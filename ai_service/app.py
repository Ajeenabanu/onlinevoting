import os
from flask import Flask, request, jsonify
from flask_cors import CORS
import easyocr
import cv2
import numpy as np
import base64
import re

app = Flask(__name__)
CORS(app)

# Initialize OCR reader
# This will download the model weights on first run
reader = easyocr.Reader(['en'])

def extract_voter_id(image_path):
    """
    Extracts alphanumeric Voter ID patterns from an image.
    Standard Indian Voter ID format is typically 3 letters followed by 7 digits (e.g., ABC1234567).
    """
    results = reader.readtext(image_path)
    text_blobs = [res[1] for res in results]
    full_text = " ".join(text_blobs).upper()
    
    # Regex for common Voter ID patterns (e.g., ABC1234567 or similar)
    # Adjust regex based on regional ID formats if necessary
    patterns = [
        r'[A-Z]{3}[0-9]{7}',  # EPIC card standard
        r'[A-Z]{2}/[0-9]{2}/[0-9]{3}/[0-9]{6}', # Old format
        r'[0-9]{10}' # Simple 10 digit
    ]
    
    found_ids = []
    for pattern in patterns:
        matches = re.findall(pattern, full_text)
        found_ids.extend(matches)
    
    return found_ids[0] if found_ids else None

@app.route('/verify-id', methods=['POST'])
def verify_id():
    try:
        data = request.json
        image_data = data.get('image') # Base64 string
        
        if not image_data:
            return jsonify({'error': 'No image data provided'}), 400
        
        # Decode base64 image
        if ',' in image_data:
            image_data = image_data.split(',')[1]
            
        img_bytes = base64.b64decode(image_data)
        nparr = np.frombuffer(img_bytes, np.uint8)
        img = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
        
        # Save temporarily for processing
        temp_path = 'temp_id.jpg'
        cv2.imwrite(temp_path, img)
        
        # Extract ID
        voter_id = extract_voter_id(temp_path)
        
        # Cleanup
        if os.path.exists(temp_path):
            os.remove(temp_path)
            
        if voter_id:
            return jsonify({
                'success': True,
                'voterId': voter_id,
                'message': f'Extracted Voter ID: {voter_id}'
            })
        else:
            return jsonify({
                'success': False,
                'message': 'Failed to identify a valid Voter ID pattern in the image.'
            })
            
    except Exception as e:
        return jsonify({'error': str(e)}), 500

if __name__ == '__main__':
    print("[ AI_SERVICE ]: Institutional ML Engine active on port 5001")
    app.run(port=5001, debug=False)
