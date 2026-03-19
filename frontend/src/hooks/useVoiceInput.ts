"use client";

import { useState, useRef, useCallback, useEffect } from 'react';

interface UseVoiceInputReturn {
  isListening: boolean;
  isSupported: boolean;
  startListening: () => void;
  stopListening: () => void;
  audioBlob: Blob | null;
}

/**
 * useVoiceInput V2 — Using MediaRecorder for high-quality audio capture.
 * Optimized for OpenAI Whisper integration.
 */
export default function useVoiceInput(
  onPauseDetected?: (blob: Blob) => void,
  pauseDuration: number = 1500
): UseVoiceInputReturn {
  const [isListening, setIsListening] = useState(false);
  const [isSupported, setIsSupported] = useState(false);
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const streamRef = useRef<MediaStream | null>(null);
  const silenceTimerRef = useRef<NodeJS.Timeout | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);

  // Check support
  useEffect(() => {
    setIsSupported(!!navigator.mediaDevices && !!(window as any).MediaRecorder);
  }, []);

  const stopListening = useCallback(() => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
    }
    if (silenceTimerRef.current) clearTimeout(silenceTimerRef.current);
    setIsListening(false);
  }, []);

  const startListening = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = () => {
        const fullBlob = new Blob(audioChunksRef.current, { type: 'audio/wav' });
        setAudioBlob(fullBlob);
        if (onPauseDetected) onPauseDetected(fullBlob);
      };

      mediaRecorder.start();
      setIsListening(true);

      // --- Simple Silence Detection ---
      const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
      const source = audioContext.createMediaStreamSource(stream);
      const analyser = audioContext.createAnalyser();
      analyser.fftSize = 256;
      source.connect(analyser);
      analyserRef.current = analyser;

      const bufferLength = analyser.frequencyBinCount;
      const dataArray = new Uint8Array(bufferLength);

      const checkSilence = () => {
        if (!isListening) return;
        analyser.getByteFrequencyData(dataArray);
        
        // Calculate volume
        let sum = 0;
        for (let i = 0; i < bufferLength; i++) sum += dataArray[i];
        const average = sum / bufferLength;

        if (average < 10) { // Threshold for "silence"
          if (!silenceTimerRef.current) {
            silenceTimerRef.current = setTimeout(() => {
              stopListening();
            }, pauseDuration);
          }
        } else {
          if (silenceTimerRef.current) {
            clearTimeout(silenceTimerRef.current);
            silenceTimerRef.current = null;
          }
        }

        if (mediaRecorder.state === 'recording') {
          requestAnimationFrame(checkSilence);
        }
      };

      checkSilence();

    } catch (err) {
      console.error('Failed to start recording:', err);
      setIsListening(false);
    }
  }, [isListening, onPauseDetected, pauseDuration, stopListening]);

  return {
    isListening,
    isSupported,
    startListening,
    stopListening,
    audioBlob,
  };
}
