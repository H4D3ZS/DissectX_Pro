import os
import time
import requests
import logging
from gtts import gTTS
from typing import List, Dict, Any, Optional

class ValkyrieEngine:
    """Project VALKYRIE: Context-Aware Vishing and TTS Orchestrator."""
    
    def __init__(self, output_dir: Optional[str] = None):
        """
        Initializes the Valkyrie Engine.
        
        Args:
            output_dir: Optional directory to save generated audio files.
        """
        self.api_key = os.environ.get('ELEVENLABS_API_KEY', '') 
        self.base_url = "https://api.elevenlabs.io/v1"
        if not output_dir:
            base_dir = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
            self.output_dir = os.path.join(base_dir, 'client', 'public', 'audio')
        else:
            self.output_dir = output_dir
            
        try:
            if not os.path.exists(self.output_dir):
                os.makedirs(self.output_dir, exist_ok=True)
        except Exception as e:
            logging.error(f"ValkyrieEngine: Failed to create audio directory: {e}")

        self.templates = {
            "bank": {
                "name": "Bank Security Alert",
                "text": "This is {company} Fraud Prevention calling to verify a suspicious transaction. Press 1 to authorize."
            },
            "enterprise": {
                "name": "Enterprise IT Update",
                "text": "Hello, this is {company} IT Support. We have detected a critical vulnerability in your workstation."
            }
        }

    def get_templates(self) -> Dict[str, Dict[str, str]]:
        """Returns the available vishing templates."""
        return self.templates

    def list_voices(self) -> List[Dict[str, str]]:
        """
        Lists available voices from Google TTS (standard) and ElevenLabs (if API key provided).
        
        Returns:
            A list of voice metadata dictionaries.
        """
        voices = [
            {"voice_id": "google_en", "name": "Google Standard (English)", "provider": "google"},
            {"voice_id": "google_es", "name": "Google Standard (Spanish)", "provider": "google"}
        ]
        
        if self.api_key:
            try:
                headers = {"xi-api-key": self.api_key}
                response = requests.get(f"{self.base_url}/voices", headers=headers, timeout=5)
                if response.status_code == 200:
                    for v in response.json().get('voices', []):
                        voices.append({
                            "voice_id": v['voice_id'], 
                            "name": f"{v['name']} (ElevenLabs)", 
                            "provider": "elevenlabs"
                        })
                else:
                    logging.warning(f"ValkyrieEngine: ElevenLabs API returned {response.status_code}")
            except Exception as e:
                logging.error(f"ValkyrieEngine: ElevenLabs API error: {e}")
                
        return voices

    def generate_speech(self, text: str, voice_id: str = "google_en") -> Optional[str]:
        """
        Converts text to speech and saves it as an MP3.
        
        Args:
            text: The text to synthesize.
            voice_id: The ID of the voice to use.
            
        Returns:
            The relative URL to the generated audio file or None on failure.
        """
        filename = f"valkyrie_{int(time.time())}.mp3"
        filepath = os.path.join(self.output_dir, filename)
        
        # Use Google TTS as default or fallback
        if "google" in voice_id or not self.api_key:
            try:
                lang = voice_id.split('_')[1] if "_" in voice_id else 'en'
                tts = gTTS(text=text, lang=lang)
                tts.save(filepath)
                return f"/audio/{filename}"
            except Exception as e:
                logging.error(f"ValkyrieEngine: Google TTS Error: {e}")
                return None

        # Try ElevenLabs
        try:
            headers = {"xi-api-key": self.api_key, "Content-Type": "application/json"}
            data = {"text": text, "model_id": "eleven_monolingual_v1"}
            response = requests.post(f"{self.base_url}/text-to-speech/{voice_id}", json=data, headers=headers)
            if response.status_code == 200:
                with open(filepath, 'wb') as f:
                    f.write(response.content)
                return f"/audio/{filename}"
            else:
                logging.error(f"ValkyrieEngine: ElevenLabs Error {response.status_code}: {response.text}")
        except Exception as e:
            logging.error(f"ValkyrieEngine: ElevenLabs Exception: {e}")
            
        return None
