from __future__ import annotations

import io
import pickle
import logging
from pathlib import Path

import numpy as np

from core.config import settings

logger = logging.getLogger(__name__)

_SUGGESTED_ACTIONS: dict[str, str] = {
    "SAD": (
        "You're carrying something heavy right now. Open the Venting Vault — "
        "write it all out and let it go. 💜"
    ),
    "ANGRY": (
        "Let the tension out through your pen, not your fists. "
        "The Venting Vault is ready for everything you're feeling. 🔥"
    ),
    "FEAR": (
        "Feeling scared or anxious? Try the 4-4-4-4 box breathing exercise "
        "in the SOS tab to ground yourself right now. 🌬️"
    ),
    "ANXIOUS": (
        "Anxiety spikes when we stay in our heads. "
        "Head to SOS → Box Breathing for a 60-second reset. 🌬️"
    ),
    "HAPPY": (
        "You sound great! Keep that energy going — "
        "lock in with a Pomodoro focus session. 🎯"
    ),
    "CALM": (
        "You're in a good headspace. Ride this wave with a deep-focus "
        "Pomodoro session in the Study tab. 📚"
    ),
    "DISGUST": (
        "When things feel wrong, naming it helps. "
        "Try journaling in the Venting Vault to process what's bothering you. ✍️"
    ),
    "NEUTRAL": (
        "Steady state detected. A short mindfulness check-in or "
        "focus session can help you make the most of this mood. 🧘"
    ),
    "SURPRISED": (
        "Something unexpected happened? Give yourself a moment. "
        "The box breathing tool in SOS can help you re-centre. 💨"
    ),
}

_DEFAULT_ACTION = (
    "Take it one breath at a time. The SOS tab has tools to help you "
    "right now — box breathing, crisis lines, and more. 💙"
)

_HIGH_RISK_EMOTIONS = {"SAD", "FEAR", "ANXIOUS", "ANGRY", "DISGUST"}
_MEDIUM_RISK_EMOTIONS = {"NEUTRAL", "SURPRISED"}


def _emotion_to_risk(emotion: str) -> str:
    e = emotion.upper()
    if e in _HIGH_RISK_EMOTIONS:
        return "High Risk"
    if e in _MEDIUM_RISK_EMOTIONS:
        return "Medium Risk"
    return "Low Risk"


class MLService:
    """Singleton service that holds loaded ML artifacts."""

    def __init__(self) -> None:
        self._model = None
        self._scaler = None
        self._encoder = None
        self._ready = False

    def load_models(self) -> None:
        """Called once from the FastAPI lifespan context."""
        import tensorflow as tf 

        model_path = Path(settings.CNN_MODEL_PATH)
        scaler_path = Path(settings.SCALER_PATH)
        encoder_path = Path(settings.ENCODER_PATH)

        if not model_path.exists():
            logger.warning(f"CNN model not found at {model_path}. ML endpoint disabled.")
            return

        try:
            self._model = tf.keras.models.load_model(str(model_path))
            with open(scaler_path, "rb") as f:
                self._scaler = pickle.load(f)
            with open(encoder_path, "rb") as f:
                self._encoder = pickle.load(f)
            self._ready = True
            logger.info("✅ ML models loaded successfully.")
        except Exception as exc:
            logger.error(f"Failed to load ML models: {exc}")

    def is_ready(self) -> bool:
        return self._ready

    @staticmethod
    def _extract_features(data: np.ndarray, sample_rate: int) -> np.ndarray:
        """
        Extract ZCR + RMSE + MFCC and concatenate into a single 1-D array.
        Matches the exact pipeline from the original Colab notebook.
        """
        import librosa

        zcr = np.squeeze(librosa.feature.zero_crossing_rate(y=data))

        rmse = np.squeeze(librosa.feature.rms(y=data))

        mfcc = np.squeeze(librosa.feature.mfcc(y=data, sr=sample_rate, n_mfcc=20))
        mfcc_flat = np.ravel(mfcc)

        return np.concatenate([zcr, rmse, mfcc_flat])

    def predict(self, audio_bytes: bytes) -> dict:
        """
        Full pipeline: bytes → librosa load → fix_length → features →
        scale → CNN predict → decode label.

        Returns a dict with emotion, risk_level, and suggested_action.
        Raises RuntimeError if models are not loaded.
        """
        if not self._ready:
            raise RuntimeError("ML models are not loaded.")

        import librosa

        data, sample_rate = librosa.load(
            io.BytesIO(audio_bytes),
            duration=2.5,
            offset=0.6,
        )

        target_length = int(2.5 * 22050) 
        data = librosa.util.fix_length(data, size=target_length)

        features = self._extract_features(data, sample_rate)

        features = features.reshape(1, 2376)

        features_scaled = self._scaler.transform(features)
        features_cnn = np.expand_dims(features_scaled, axis=2)

        predictions = self._model.predict(features_cnn, verbose=0)
        y_pred = self._encoder.inverse_transform(predictions)
        emotion: str = y_pred[0][0].upper()

        risk_level = _emotion_to_risk(emotion)
        suggested_action = _SUGGESTED_ACTIONS.get(emotion, _DEFAULT_ACTION)

        return {
            "emotion": emotion,
            "risk_level": risk_level,
            "suggested_action": suggested_action,
        }

ml_service = MLService()
