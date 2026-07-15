from flask import Flask, render_template, request, jsonify, send_file
import os
import tempfile
from stego_image import encode_image, decode_image
from werkzeug.utils import secure_filename

app = Flask(__name__)

UPLOAD_FOLDER = os.path.join(tempfile.gettempdir(), "stegno_uploads")
os.makedirs(UPLOAD_FOLDER, exist_ok=True)

LAST_OUTPUT = None

@app.route("/")
def home():
    return render_template("home.html")

@app.route("/encode", methods=["GET", "POST"])
def encode():
    global LAST_OUTPUT

    if request.method == "GET":
        return render_template("encode.html")

    file = request.files["image"]
    msg = request.form["message"]
    outname = secure_filename(request.form.get("outname", "encoded.png")) or "encoded.png"
    if not outname.lower().endswith(".png"):
        outname = f"{outname}.png"

    in_path = os.path.join(UPLOAD_FOLDER, "input.png")
    out_path = os.path.join(UPLOAD_FOLDER, outname)

    file.save(in_path)

    try:
        encode_image(in_path, msg, out_path)
        LAST_OUTPUT = out_path
        return jsonify({"success": True, "output": "/download", "preview": "/preview"})
    except Exception as e:
        return jsonify({"success": False, "error": str(e)})

@app.route("/decode", methods=["GET", "POST"])
def decode():
    if request.method == "GET":
        return render_template("decode.html")

    file = request.files["image"]
    in_path = os.path.join(UPLOAD_FOLDER, "decode.png")
    file.save(in_path)

    try:
        msg = decode_image(in_path)
        return jsonify({"success": True, "message": msg})
    except:
        return jsonify({"success": False, "error": "No hidden data found"})

@app.route("/download")
def download():
    global LAST_OUTPUT
    if LAST_OUTPUT and os.path.exists(LAST_OUTPUT):
        return send_file(LAST_OUTPUT, as_attachment=True)
    return "No file"

@app.route("/preview")
def preview():
    global LAST_OUTPUT
    if LAST_OUTPUT and os.path.exists(LAST_OUTPUT):
        return send_file(LAST_OUTPUT)
    return "No file"

if __name__ == "__main__":
    app.run(debug=True)
