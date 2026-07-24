import torch
import torch.nn as nn
import torch.nn.functional as F

class CustomASRModel(nn.Module):
    """
    A proprietary Convolutional-Recurrent Neural Network (CRNN) for Speech-to-Text.
    It takes Log-Mel Spectrograms and outputs character probabilities for CTC loss.
    """
    def __init__(self, input_dim=80, hidden_dim=512, num_classes=50):
        # num_classes includes the characters of the target language + 1 for blank token (CTC)
        super(CustomASRModel, self).__init__()
        
        # 1D Convolutions to extract local acoustic features
        self.conv1 = nn.Conv1d(input_dim, hidden_dim // 2, kernel_size=3, stride=1, padding=1)
        self.bn1 = nn.BatchNorm1d(hidden_dim // 2)
        
        self.conv2 = nn.Conv1d(hidden_dim // 2, hidden_dim, kernel_size=3, stride=2, padding=1)
        self.bn2 = nn.BatchNorm1d(hidden_dim)

        # Bidirectional GRU for temporal sequence modeling
        self.rnn = nn.GRU(
            input_size=hidden_dim, 
            hidden_size=hidden_dim, 
            num_layers=3, 
            batch_first=True, 
            bidirectional=True
        )
        
        # Fully connected layer to map to character probabilities
        self.fc = nn.Linear(hidden_dim * 2, num_classes)

    def forward(self, x):
        # x shape: (batch_size, n_mels=80, time_steps)
        x = x.squeeze(1) # Remove channel dim if present
        
        # CNN Feature Extraction
        x = F.relu(self.bn1(self.conv1(x)))
        x = F.relu(self.bn2(self.conv2(x)))
        
        # RNN expects (batch, time, features), so we transpose
        x = x.transpose(1, 2)
        
        # Temporal modeling
        x, _ = self.rnn(x)
        
        # Map to vocabulary size
        x = self.fc(x)
        
        # Log Softmax is required for CTC Loss during training
        return F.log_softmax(x, dim=-1)

    def decode_mock(self, output_tensor):
        """
        Since this architecture is currently untrained (random weights),
        we provide a mock decoder. A real decoder would use greedy decoding
        or beam search over the CTC probabilities.
        """
        # Return a simulated transcript just to prove the pipeline is hooked up
        return "this is a mock transcript from the custom UNTRAINED architecture"
