from flask import Flask, render_template, request, jsonify
import json
import os

app = Flask(__name__)

@app.after_request
def add_header(response):
    response.headers['Bypass-Tunnel-Reminder'] = 'true'
    return response

def load_data(filename):
    filepath = os.path.join(app.root_path, 'data', filename)
    with open(filepath, 'r', encoding='utf-8') as f:
        return json.load(f)

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/parties')
def parties():
    parties_data = load_data('parties.json')
    return render_template('parties.html', parties=parties_data)

@app.route('/schemes')
def schemes():
    schemes_data = load_data('schemes.json')
    parties_data = {p['id']: p['name'] for p in load_data('parties.json')}
    return render_template('schemes.html', schemes=schemes_data, parties=parties_data)

@app.route('/compare')
def compare():
    parties_data = load_data('parties.json')
    return render_template('compare.html', parties=parties_data)

@app.route('/api/compare')
def api_compare():
    p1 = request.args.get('p1')
    p2 = request.args.get('p2')
    parties_data = load_data('parties.json')
    
    party1 = next((p for p in parties_data if p['id'] == p1), None)
    party2 = next((p for p in parties_data if p['id'] == p2), None)
    
    return jsonify({"party1": party1, "party2": party2})

@app.route('/chat')
def chat():
    return render_template('chat.html')

@app.route('/api/chat', methods=['POST'])
def api_chat():
    user_message = request.json.get('message', '').lower()
    
    response = "I am Vote Smart AI assistant. I can answer questions about political parties and their schemes in Tamil Nadu."
    
    if 'dmk' in user_message:
        response = "The DMK (Dravida Munnetra Kazhagam) is currently led by M. K. Stalin. Their ideology includes Social Democracy."
    elif 'aiadmk' in user_message:
        response = "The AIADMK (All India Anna Dravida Munnetra Kazhagam) is led by Edappadi K. Palaniswami."
    elif 'scheme' in user_message or 'welfare' in user_message:
        response = "Tamil Nadu has various welfare schemes like the Chief Minister's Breakfast Scheme, Amma Canteens, and Kalaignar Magalir Urimai Thittam."
    elif 'compare' in user_message:
        response = "You can compare different parties and their ideologies using the Compare tool from the navigation menu."
        
    return jsonify({"reply": response})

@app.route('/api/search')
def api_search():
    query = request.args.get('q', '').lower()
    if not query:
        return jsonify([])
        
    parties_data = load_data('parties.json')
    schemes_data = load_data('schemes.json')
    
    results = []
    
    for p in parties_data:
        if query in p['name'].lower() or query in p['shortName'].lower() or query in p['leader'].lower():
            results.append({"type": "Party", "name": p['name'], "link": "/parties"})
            
    for s in schemes_data:
        if query in s['name'].lower() or query in s['description'].lower():
            results.append({"type": "Scheme", "name": s['name'], "link": "/schemes"})
            
    return jsonify(results)

if __name__ == '__main__':
    app.run(debug=True, host='0.0.0.0', port=5000)
