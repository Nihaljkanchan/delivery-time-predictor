# ── Backend — Flask API ──
from flask import Flask, request, jsonify
from flask_cors import CORS
import pickle
import numpy as np

app = Flask(__name__)
CORS(app)

# Load model and scaler
with open('rf_model.pkl', 'rb') as f:
    model = pickle.load(f)

with open('scaler.pkl', 'rb') as f:
    scaler = pickle.load(f)

# Label encoding mappings
weatherconditions_map = {
    'Sunny': 4, 'Stormy': 3, 'Sandstorms': 2,
    'Cloudy': 0, 'Fog': 1, 'Windy': 5
}
traffic_map = {
    'Low': 2, 'Medium': 3, 'High': 0, 'Jam': 1
}
type_of_order_map = {
    'Snack': 3, 'Drinks': 1, 'Buffet': 0, 'Meal': 2
}
type_of_vehicle_map = {
    'motorcycle': 2, 'scooter': 3,
    'electric_scooter': 1, 'bicycle': 0
}
festival_map = { 'No': 0, 'Yes': 1 }
city_map = { 'Urban': 2, 'Semi-Urban': 1, 'Metropolitan': 0 }

@app.route('/', methods=['GET'])
def home():
    return jsonify({'message': 'Delivery Time Prediction API is running!'})

@app.route('/predict', methods=['POST'])
def predict():
    try:
        data = request.get_json()

        features = [
            30.0,                                               # Delivery_person_Age
            4.5,                                                # Delivery_person_Ratings
            weatherconditions_map[data['Weatherconditions']],
            traffic_map[data['Road_traffic_density']],
            2.0,                                                # Vehicle_condition
            type_of_order_map[data['Type_of_order']],
            type_of_vehicle_map[data['Type_of_vehicle']],
            1.0,                                                # multiple_deliveries
            festival_map[data['Festival']],
            city_map[data['City']],
            float(data['Order_Hour']),
            3.0,                                                # Order_DayOfWeek
            float(data['Distance_km'])
        ]

        features_scaled = scaler.transform([features])
        prediction = model.predict(features_scaled)[0]

        return jsonify({
            'success': True,
            'predicted_time': round(float(prediction), 2),
            'message': f'Estimated delivery time is {round(float(prediction), 2)} minutes'
        })

    except Exception as e:
        return jsonify({'success': False, 'error': str(e)})

if __name__ == '__main__':
    app.run(debug=True, port=5000)