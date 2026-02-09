import joblib

model = joblib.load("intent_model.pkl")
vectorizer = joblib.load("vectorizer.pkl")

def predict_intent(text):
    X = vectorizer.transform([text])
    return model.predict(X)[0]
