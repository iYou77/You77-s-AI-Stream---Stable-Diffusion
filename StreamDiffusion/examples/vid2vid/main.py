import os
import sys
from typing import Literal, Dict, Optional
import fire
import torch
from torchvision.io import read_video
from tqdm import tqdm
import cv2  # <-- added OpenCV import

sys.path.append(os.path.join(os.path.dirname(__file__), "..", ".."))

from utils.wrapper import StreamDiffusionWrapper

CURRENT_DIR = os.path.dirname(os.path.abspath(__file__))


def write_video_opencv(filename, video_tensor, fps):
    # video_tensor shape: (frames, height, width, channels), dtype=uint8
    video_np = video_tensor.cpu().numpy()

    height, width = video_np.shape[1], video_np.shape[2]
    fourcc = cv2.VideoWriter_fourcc(*"mp4v")  # mp4 codec
    out = cv2.VideoWriter(filename, fourcc, fps, (width, height))

    for frame in video_np:
        # Convert RGB to BGR for OpenCV
        frame_bgr = cv2.cvtColor(frame, cv2.COLOR_RGB2BGR)
        out.write(frame_bgr)

    out.release()


def process_video(
    input: str,
    output: str = os.path.join(CURRENT_DIR, "..", "..", "images", "outputs", "output.mp4"),
    model_id: str = "KBlueLeaf/kohaku-v2.1",
    lora_dict: Optional[Dict[str, float]] = None,
    prompt: str = "1girl with brown dog ears, thick frame glasses",
    scale: float = 1.0,
    acceleration: Literal["none", "xformers", "tensorrt"] = "xformers",
    use_denoising_batch: bool = True,
    enable_similar_image_filter: bool = True,
    seed: int = 2,
):

    # Check if input file exists
    if not os.path.isfile(input):
        print(f"Error: Input file '{input}' does not exist.")
        return

    # Read video frames with pts_unit='sec' to fix warning
    video_info = read_video(input, pts_unit="sec")
    video = video_info[0].float() / 255  # Normalize to [0,1]
    fps = video_info[2].get("video_fps", 30)  # Default fps=30 if missing

    height = int(video.shape[1] * scale)
    width = int(video.shape[2] * scale)

    # Initialize StreamDiffusion pipeline
    stream = StreamDiffusionWrapper(
        model_id_or_path=model_id,
        lora_dict=lora_dict,
        t_index_list=[35, 45],
        frame_buffer_size=1,
        width=width,
        height=height,
        warmup=10,
        acceleration=acceleration,
        do_add_noise=False,
        mode="img2img",
        output_type="pt",
        enable_similar_image_filter=enable_similar_image_filter,
        similar_image_filter_threshold=0.98,
        use_denoising_batch=use_denoising_batch,
        seed=seed,
    )

    stream.prepare(
        prompt=prompt,
        num_inference_steps=50,
    )

    video_result = torch.zeros(video.shape[0], height, width, 3)

    # Warmup
    for _ in range(stream.batch_size):
        stream(image=video[0].permute(2, 0, 1))

    # Process each frame
    for i in tqdm(range(video.shape[0])):
        output_image = stream(video[i].permute(2, 0, 1))
        video_result[i] = output_image.permute(1, 2, 0)

    video_result = (video_result * 255).byte()

    # Write video with OpenCV instead of torchvision.write_video
    write_video_opencv(output, video_result[2:], fps=int(round(fps)))


if __name__ == "__main__":
    fire.Fire(process_video)
