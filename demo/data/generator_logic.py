import matplotlib.pyplot as plt
import numpy as np
import hashlib

def run_generation(output_path, source_filename):
    # 1. Deterministic Seed from Filename
    seed_hex = hashlib.md5(source_filename.encode()).hexdigest()
    seed = int(seed_hex[:8], 16)
    np.random.seed(seed)

    # 2. Setup Resolution and Grid
    res = 800
    x = np.linspace(-2, 2, res)
    y = np.linspace(-2, 2, res)
    X, Y = np.meshgrid(x, y)

    # 3. Randomize Pattern Parameters
    # We use layers to create "Domain Warping" for complexity
    layers = np.random.randint(2, 5)
    Z = np.zeros_like(X)
    
    # Randomly select a "flavor" of math for this specific file
    flavor = seed % 3 
    
    for i in range(1, layers + 1):
        freq = np.random.uniform(1.0, 5.0) * i
        amp = 1.0 / i
        
        if flavor == 0: # Swirly / Fluid
            Z += amp * np.sin(X * freq + np.cos(Y * freq + seed))
            Z += amp * np.cos(Y * freq - np.sin(X * freq - seed))
        elif flavor == 1: # Geometric / Crystalline
            Z += amp * np.abs(np.sin(X * freq) * np.cos(Y * freq))
        else: # Radial / Organic
            R = np.sqrt(X**2 + Y**2)
            Z += amp * np.sin(R * freq - np.arctan2(Y, X) * (seed % 4))

    # 4. Final Colorization
    # Pick from a list of visually striking palettes
    palettes = ['magma', 'inferno', 'plasma', 'twilight_shifted', 'gnuplot2', 'ocean', 'terrain']
    chosen_cmap = palettes[seed % len(palettes)]

    plt.figure(figsize=(8, 8), dpi=100)
    plt.imshow(Z, cmap=chosen_cmap, interpolation='bicubic')
    plt.axis('off')
    
    # Save with high quality
    plt.savefig(output_path, bbox_inches='tight', pad_inches=0, facecolor='black')
    plt.close()