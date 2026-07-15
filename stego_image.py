import cv2
from PIL import Image
import struct
import os

STANDARD_SIZE = (512, 512)

def prepare_image(path):
    img = Image.open(path).convert("RGB").resize(STANDARD_SIZE)
    out = os.path.join(os.path.dirname(path), "prepared.png")
    img.save(out)
    return out

def encode_image(image_path, secret, out_path):
    image_path = prepare_image(image_path)
    img = cv2.imread(image_path)

    data = secret.encode("utf-8")
    header = struct.pack(">I", len(data))
    payload = header + data

    binary = ''.join(format(b, '08b') for b in payload)

    idx = 0
    h, w, _ = img.shape

    for i in range(h):
        for j in range(w):
            for c in range(3):
                if idx < len(binary):
                    val = int(img[i, j, c])
                    img[i, j, c] = (val & 254) | int(binary[idx])
                    idx += 1

    cv2.imwrite(out_path, img)
    return out_path

def decode_image(image_path):
    img = cv2.imread(image_path)

    bits = ""
    for row in img:
        for pixel in row:
            for c in range(3):
                bits += str(pixel[c] & 1)

    header_bits = bits[:32]
    msg_len = int(header_bits, 2)

    data_bits = bits[32:32 + msg_len * 8]

    data = bytearray()
    for i in range(0, len(data_bits), 8):
        data.append(int(data_bits[i:i+8], 2))

    return data.decode("utf-8")
