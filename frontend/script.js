// ── Delivery Time Predictor — Script ──

document.getElementById('predictionForm').addEventListener('submit', async function(e) {
    e.preventDefault();

    const data = {
        Weatherconditions:    document.getElementById('weather').value,
        Road_traffic_density: document.getElementById('traffic').value,
        City:                 document.getElementById('city').value,
        Festival:             document.getElementById('festival').value,
        Type_of_order:        document.getElementById('order_type').value,
        Type_of_vehicle:      document.getElementById('vehicle_type').value,
        Order_Hour:           document.getElementById('order_hour').value,
        Distance_km:          document.getElementById('distance').value
    };

    // Button loading state
    const btn = document.querySelector('.predict-btn');
    btn.classList.add('loading');
    btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Predicting...';

    try {
        const response = await fetch('http://127.0.0.1:5000/predict', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });

        const result = await response.json();

        if (result.success) {
            const resultCard    = document.getElementById('resultCard');
            const resultTime    = document.getElementById('resultTime');
            const resultMessage = document.getElementById('resultMessage');
            const resultBadges  = document.getElementById('resultBadges');

            resultTime.textContent = result.predicted_time + ' mins';

            let badgeHTML = '';
            let message   = '';

            if (result.predicted_time <= 25) {
                message   = '🚀 Great news! Your order will arrive very quickly!';
                badgeHTML = `
                    <span class="badge badge-fast">⚡ Fast Delivery</span>
                    <span class="badge badge-fast">✅ On Time</span>
                `;
            } else if (result.predicted_time <= 40) {
                message   = '🙂 Your order is on its way and will arrive soon!';
                badgeHTML = `
                    <span class="badge badge-medium">🕐 Moderate Time</span>
                    <span class="badge badge-medium">📦 In Transit</span>
                `;
            } else {
                message   = '⏳ Your order might take a bit longer due to conditions.';
                badgeHTML = `
                    <span class="badge badge-slow">🐢 Slow Delivery</span>
                    <span class="badge badge-slow">⚠️ Delayed</span>
                `;
            }

            resultMessage.textContent = message;
            resultBadges.innerHTML    = badgeHTML;

            resultCard.classList.remove('show');
            setTimeout(() => {
                resultCard.classList.add('show');
                resultCard.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }, 100);

        } else {
            alert('Error: ' + result.error);
        }

    } catch (error) {
        alert('Could not connect to backend. Make sure Flask server is running on port 5000.');
    }

    btn.classList.remove('loading');
    btn.innerHTML = '<i class="fas fa-brain"></i> Predict Delivery Time';
});