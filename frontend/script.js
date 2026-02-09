const startButton = document.getElementById('startButton');
const userInputDisplay = document.getElementById('userInput');
const assistantOutputDisplay = document.getElementById('assistantOutput');
const statusMessage = document.getElementById('statusMessage');

const BACKEND_URL = 'http://127.0.0.1:5000/process';

const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
const SpeechSynthesis = window.speechSynthesis;

let recognition;
let isListening = false;

if (SpeechRecognition && SpeechSynthesis) {
    recognition = new SpeechRecognition();
    recognition.continuous = false; 
    recognition.lang = 'en-US'; 
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;


    recognition.onstart = () => {
        isListening = true;
        statusMessage.textContent = 'Status: Listening...';
        startButton.textContent = 'Stop Listening';
        startButton.classList.add('listening');
        startButton.disabled = false;
        userInputDisplay.textContent = '-';
        assistantOutputDisplay.textContent = '-';
        console.log('Speech recognition started');
    };

    recognition.onresult = (event) => {
        const transcript = event.results[0][0].transcript;
        userInputDisplay.textContent = transcript;
        statusMessage.textContent = 'Status: Processing...';
        startButton.disabled = true;
        console.log('Speech recognized:', transcript);


        sendToBackend(transcript);
    };

    recognition.onerror = (event) => {
        console.error('Speech recognition error:', event.error);
        let errorMessage = `Error: ${event.error}`;
        if (event.error === 'no-speech') {
            errorMessage = "Error: No speech detected. Please try again.";
        } else if (event.error === 'audio-capture') {
            errorMessage = "Error: Microphone problem. Check connection & permissions.";
        } else if (event.error === 'not-allowed') {
            errorMessage = "Error: Microphone access denied. Please allow permission.";
        }
        statusMessage.textContent = errorMessage;
        stopListeningUI();
    };

    recognition.onend = () => {
        if (isListening && !startButton.disabled) { 
             stopListeningUI();
        }
        console.log('Speech recognition ended');
    };

    startButton.addEventListener('click', () => {
        if (!isListening) {
            // Start listening
            try {
                recognition.start();
                // UI updates handled by recognition.onstart
            } catch (error) {
                 console.error("Error starting recognition:", error);
                 statusMessage.textContent = "Error: Could not start listening. Browser might require interaction first.";
                 startButton.disabled = false; // Keep enabled if start fails
            }
        } else {
            // Stop listening manually
            recognition.stop();
            stopListeningUI(); // Update UI immediately
        }
    });

} else {
    // --- Handle Lack of Browser Support ---
    statusMessage.textContent = "Status: Error - Your browser doesn't support the Web Speech API.";
    startButton.disabled = true;
    console.error("Web Speech API not supported in this browser.");
}

function stopListeningUI() {
    isListening = false;
    statusMessage.textContent = 'Status: Idle';
    startButton.textContent = 'Start Listening';
    startButton.classList.remove('listening');
    startButton.disabled = false;
}



async function sendToBackend(text) {
    console.log('Sending to backend:', text);
    try {
        const response = await fetch(BACKEND_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ query: text }),
        });

        if (!response.ok) {
            let errorBody = "No details provided.";
            try {
                const errorJson = await response.json();
                errorBody = errorJson.error || JSON.stringify(errorJson);
            } catch (parseError) {
            }
            throw new Error(`Backend request failed! Status: ${response.status}. Details: ${errorBody}`);
        }

        const data = await response.json();

        if (data && data.reply) {
            assistantOutputDisplay.textContent = data.reply;
            statusMessage.textContent = 'Status: Responded';
            console.log('Received reply from backend:', data.reply);
            speak(data.reply);
        } else {
            console.error("Invalid response format from backend:", data);
            throw new Error("Invalid response format received from backend.");
        }

    } catch (error) {
        console.error('Error communicating with backend:', error);
        assistantOutputDisplay.textContent = `Error: ${error.message}`;
        statusMessage.textContent = 'Status: Backend Error';
    } finally {
       if (!SpeechSynthesis.speaking) {
            startButton.disabled = false;
       }
       if (isListening) {
            stopListeningUI();
       }
    }
}

function speak(text) {
    if (!SpeechSynthesis) {
        console.warn("Speech Synthesis not supported.");
        startButton.disabled = false;
        return;
    }

    if (SpeechSynthesis.speaking) {
        console.log('Cancelling previous speech');
        SpeechSynthesis.cancel();
    }

    if (text && text.trim() !== '') {
        const utterance = new SpeechSynthesisUtterance(text);

        utterance.onstart = () => {
            console.log("SpeechSynthesis starting...");
            startButton.disabled = true;
        };

        utterance.onerror = (event) => {
            console.error('SpeechSynthesis error:', event.error);
            assistantOutputDisplay.textContent += " (Error speaking response)";
            startButton.disabled = false;
            statusMessage.textContent = 'Status: Speech Error';
        };

        utterance.onend = () => {
            console.log("SpeechSynthesis finished.");
            startButton.disabled = false;
        };

        SpeechSynthesis.speak(utterance);
    } else {
        console.log("No text provided to speak.");
        startButton.disabled = false;
    }
}

statusMessage.textContent = (SpeechRecognition && SpeechSynthesis) ? 'Status: Ready' : "Status: Error - Web Speech API Not Supported";
if (!SpeechRecognition || !SpeechSynthesis) {
    startButton.disabled = true;
}