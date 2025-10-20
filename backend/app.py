# http://127.0.0.1:5000
# this takes forever to startup because of sklearn

from flask import Flask, jsonify, request, session
from flask_cors import CORS
import pandas as pd
import io
import os

from sklearn.model_selection import train_test_split
from sklearn.metrics import accuracy_score
from sklearn.tree import DecisionTreeClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.ensemble import RandomForestClassifier, GradientBoostingClassifier, BaggingClassifier
from sklearn.svm import SVC

app = Flask(__name__)
CORS(app, supports_credentials=True) # for sessions

app.config['SECRET_KEY'] = os.urandom(24)

@app.route("/api/message")
def get_message():
    return jsonify(message="Hello from the Flask backend!")

# This endpoint is for POST requests (sending data)
@app.route("/api/process", methods=['POST'])
def process_data():
    # 1. Get the JSON data sent from the frontend
    data = request.get_json()

    # 2. Process the data (for now, we'll just extract it)
    user_input = data.get('userInput', '') # Use .get for safety

    # 3. Create a response
    response_message = f"Backend received your message: '{user_input}'"

    # 4. Send the response back as JSON
    return jsonify(message=response_message)

# --- ADD THIS NEW FILE UPLOAD ENDPOINT ---
@app.route('/api/upload', methods=['POST'])
def upload_file():
    # Check if a file was posted
    if 'file' not in request.files:
        return jsonify({'error': 'No file part in the request'}), 400

    file = request.files['file']

    # If the user does not select a file, the browser submits an empty file without a filename.
    if file.filename == '':
        return jsonify({'error': 'No selected file'}), 400

    if file:
        try:
            filename = file.filename
            # Read the file into a Pandas DataFrame
            if filename.endswith('.csv'):
                # Use io.StringIO to treat the file content as a text file
                df = pd.read_csv(io.StringIO(file.read().decode('utf-8')))
            elif filename.endswith('.txt'):
                 # Assuming tab-separated or comma-separated for .txt
                df = pd.read_csv(io.StringIO(file.read().decode('utf-8')), delimiter=r'\s+|,', engine='python')
            elif filename.endswith(('.xls', '.xlsx')):
                # Use io.BytesIO for binary files like Excel
                df = pd.read_excel(io.BytesIO(file.read()))
            else:
                return jsonify({'error': 'Unsupported file type'}), 400

            session['dataframe'] = df.to_json(orient='split')

            columns = df.columns.tolist()

            return jsonify({
                'message': 'File uploaded successfully!',
                'filename': file.filename,
                'columns': columns
            })

        except Exception as e:
            return jsonify({'error': f'An error occurred: {str(e)}'}), 500
# -----------------------------------------------

# ----------------------------
@app.route('/api/train', methods=['POST'])
def train_model():
    # --- NEW DYNAMIC TRAINING LOGIC ---

    # 1. Get the model name and target column from the request
    data = request.get_json()
    model_name = data.get('model')
    target_column = data.get('target')

    # 2. Retrieve the DataFrame from the session
    df_json = session.get('dataframe')
    if not df_json:
        return jsonify({'error': 'No dataset found. Please upload a file first.'}), 400

    df = pd.read_json(df_json, orient='split')

    # 3. Define our model mapping
    # This is the clean, scalable way to select models
    classification_models = {
        'decision_tree': DecisionTreeClassifier,
        'logistic_regression': LogisticRegression,
        'random_forest': RandomForestClassifier,
        'svm': SVC,
        'boosting': GradientBoostingClassifier,
        'bagging': BaggingClassifier
    }

    if model_name not in classification_models:
        return jsonify({'error': 'Invalid model selected'}), 400

    try:
        # 4. Prepare data
        X = df.drop(target_column, axis=1)
        y = df[target_column]
        X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)

        # 5. Instantiate and train the selected model
        ModelClass = classification_models[model_name]
        model = ModelClass()
        model.fit(X_train, y_train)

        # 6. Evaluate and return results
        predictions = model.predict(X_test)
        accuracy = accuracy_score(y_test, predictions)

        return jsonify({
            'message': f'Model "{model_name}" trained successfully!',
            'accuracy': accuracy * 100
        })
    except Exception as e:
        return jsonify({'error': str(e)}), 500

if __name__ == "__main__":
    app.run(debug=True)