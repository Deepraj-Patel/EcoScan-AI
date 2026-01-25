import tensorflow as tf
from tensorflow.keras import layers, models
import os

if not os.path.exists('models'):
    os.makedirs('models')

model = models.Sequential([
    layers.Input(shape=(224, 224, 3)),
    layers.Conv2D(32, (3, 3), activation='relu'),
    layers.Flatten(),
    layers.Dense(4, activation='softmax') 
])

model.save('models/garbage_model.h5')
print("✅ Dummy model created!")