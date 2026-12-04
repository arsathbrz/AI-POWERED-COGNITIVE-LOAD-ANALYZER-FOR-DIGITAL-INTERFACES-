from flask import Flask, request, jsonify
from flask_cors import CORS
from PIL import Image
import os

app = Flask(__name__)
CORS(app)


@app.route('/analyze', methods=['POST'])
def analyze():
    if 'image' not in request.files:
        return jsonify({"error": "No image uploaded"}), 400

    image_file = request.files['image']
    image = Image.open(image_file)
    image = image.convert("RGB")

    pixels = list(image.getdata())

    total_brightness = 0
    variation = 0
    previous_brightness = None

    for pixel in pixels:
        r, g, b = pixel
        brightness = (r + g + b) / 3

        total_brightness += brightness

        if previous_brightness is not None:
            variation += abs(brightness - previous_brightness)

        previous_brightness = brightness

    avg_brightness = total_brightness / len(pixels)
    avg_variation = variation / len(pixels)

    quality_score = 100

    if avg_brightness < 80:
        quality_score -= 20

    if avg_brightness > 200:
        quality_score -= 20

    if avg_variation > 50:
        quality_score -= 30

    quality_score = max(0, quality_score)
    cognitive_load = 100 - quality_score

    issues = []
    suggestions = []

    # Brightness
    if avg_brightness > 220:
        issues.append("High brightness detected")
        suggestions.append("Reduce brightness in highlighted sections to avoid eye strain")

    elif avg_brightness < 60:
        issues.append("Low brightness detected")
        suggestions.append("Increase brightness or contrast for better readability")

    # Complexity
    if avg_variation > 50:
        issues.append("High visual complexity")
        suggestions.append("Simplify layout by reducing elements and improving spacing")

    # Clean UI case
    if not issues:
        issues.append("No major issues detected")
        suggestions.append("UI is well-structured. Maintain consistency and readability across all sections.")

    suggestion = " ".join(suggestions)
    # 🔥 REGION DETECTION (grid-based)
    regions = []
    grid = 3

    region_w = image.width // grid
    region_h = image.height // grid

    for r in range(grid):
        for c in range(grid):
            x_start = c * region_w
            y_start = r * region_h

            brightness_sum = 0
            count = 0
            variation = 0
            prev = None

            for x in range(x_start, min(x_start + region_w, image.width)):
                for y in range(y_start, min(y_start + region_h, image.height)):
                    px = image.getpixel((x, y))
                    b = sum(px) / 3

                    brightness_sum += b
                    count += 1

                    if prev is not None:
                        variation += abs(b - prev)
                    prev = b

            avg_b = brightness_sum / count
            avg_v = variation / count

            region_type = None

            if avg_b > 220:
                region_type = "bright"
            elif avg_b < 60:
                region_type = "dark"
            elif avg_v > 50:
                region_type = "complex"

            if region_type:
                intensity = 0

                if region_type == "bright":
                    intensity = (avg_b - 150) / 100

                elif region_type == "dark":
                    intensity = (100 - avg_b) / 100

                elif region_type == "complex":
                    intensity = avg_v / 60

                intensity = max(min(intensity, 1), 0)
                regions.append({
                    "x": x_start,
                    "y": y_start,
                    "width": region_w,
                    "height": region_h,
                    "type": region_type,
                    "intensity": round(intensity, 2)
                })
    return jsonify({
    "qualityScore": round(quality_score),
    "cognitiveLoad": round(cognitive_load),
    "brightness": round(avg_brightness),
    "complexity": round(avg_variation),
    "issues": issues,
    "suggestion": suggestion,

    # 👇 prepare for V2 (no visual change yet)
    "regions": regions,
    "imageWidth": image.width,
    "imageHeight": image.height
})


@app.route('/')
def health():
    return jsonify({"status": "CogniUX backend running"})


if __name__ == '__main__':
    app.run(host='0.0.0.0', port=int(os.environ.get('PORT', 5000)), debug=False)
