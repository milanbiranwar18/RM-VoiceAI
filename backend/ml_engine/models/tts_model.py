import torch
import torch.nn as nn

class CustomTTSModel(nn.Module):
    """
    A lightweight, proprietary Text-to-Speech synthesizer.
    Generates raw audio waveforms from text embeddings.
    """
    def __init__(self, vocab_size=100, embed_dim=256, mel_dim=80):
        super(CustomTTSModel, self).__init__()
        self.embedding = nn.Embedding(vocab_size, embed_dim)
        
        self.decoder = nn.Sequential(
            nn.LSTM(embed_dim, 512, num_layers=2, batch_first=True),
        )
        self.mel_linear = nn.Linear(512, mel_dim)
        
        # A simple generative upsampler (Mock Vocoder)
        self.vocoder = nn.ConvTranspose1d(mel_dim, 1, kernel_size=1024, stride=256, padding=384)

    def forward(self, text_seq):
        # text_seq: (batch_size, seq_len)
        x = self.embedding(text_seq)
        
        out, _ = self.decoder(x)
        mel_spec = self.mel_linear(out)
        
        # Convert Mel to Waveform
        mel_spec = mel_spec.transpose(1, 2)
        waveform = self.vocoder(mel_spec)
        
        return waveform
        
    def synthesize_mock(self, text):
        """
        Returns a dummy waveform since the model is untrained.
        """
        # Generates 1 second of white noise (16kHz)
        return torch.randn(1, 16000)
