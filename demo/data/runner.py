import os
import uuid
import glob
import importlib.util

def main():
    slug = uuid.uuid4().hex[:6]
    output_dir = f"output/{slug}"
    os.makedirs(output_dir, exist_ok=True)
    
    # Target all .py files in analysis/
    files = glob.glob("analysis/*.py")
    
    for file_path in files:
        module_name = os.path.splitext(os.path.basename(file_path))[0]
        
        # Dynamically import the file as a module
        spec = importlib.util.spec_from_file_location(module_name, file_path)
        module = importlib.util.module_from_spec(spec)
        spec.loader.exec_module(module)
        
        # Execute the function with the target path
        image_path = os.path.join(output_dir, f"{module_name}.png")
        if hasattr(module, 'generate'):
            module.generate(image_path)

    # Output only the slug
    print(slug)

if __name__ == "__main__":
    main()