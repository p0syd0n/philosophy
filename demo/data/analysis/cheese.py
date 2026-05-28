import sys
import os

# Allow importing from the parent directory
sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))
from generator_logic import run_generation

def generate(path):
    # Pass its own name and the target path to the generator
    run_generation(path, os.path.basename(__file__))