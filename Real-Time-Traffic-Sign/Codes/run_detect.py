import os

def list_files(directory):
    """Lists files in the specified directory."""
    try:
        print(f"\nFiles in '{directory}':\n")
        files = os.listdir(directory)
        for idx, file in enumerate(files, start=1):
            print(f"{idx}. {file}")
        return files
    except FileNotFoundError:
        print(f"Error: Directory '{directory}' not found.")
        return []

def check_display_available():
    """Check if a display is available for showing GUI windows."""
    if os.name == 'nt':  # Windows
        return True
    # Linux/Mac - check for DISPLAY environment variable
    return os.environ.get('DISPLAY') is not None

def run_detect():
    base_dir = "../Test"
    current_dir = base_dir
    display_available = check_display_available()
    
    if display_available:
        print("✅ Display detected - Real-time visualization will be enabled for videos/webcam")
    else:
        print("⚠️  No display detected - Results will be saved to ../Results folder only")

    while True:
        print(f"\nCurrent directory: {current_dir}")
        files = list_files(current_dir)

        if not files:
            print("No files found. Exiting.")
            return

        print("\nOptions:")
        print("1. Enter the number corresponding to a file to process it.")
        print("2. Type 'cd [folder_name]' to navigate to a folder.")
        print("3. Type 'webcam' to use the webcam for detection.")
        print("4. Type 'exit' to quit.")
        
        user_input = input("\nYour choice: ").strip()

        if user_input.lower() == "exit":
            print("Exiting the program.")
            break
        elif user_input.lower() == "webcam":
            # Use webcam as source
            print("\n🎥 Starting webcam detection...")
            print("Press 'q' in the video window to quit")
            command = "python detect.py --source 0 --view-img"
            print(f"Running command: {command}\n")
            os.system(command)
        elif user_input.startswith("cd "):
            # Change directory if user specifies a folder
            folder_name = user_input[3:].strip()
            new_dir = os.path.join(current_dir, folder_name)
            if os.path.isdir(new_dir):
                current_dir = new_dir
            else:
                print(f"Error: '{folder_name}' is not a valid directory.")
        elif user_input.isdigit():
            # Run detection on the chosen file
            choice = int(user_input)
            if 1 <= choice <= len(files):
                chosen_file = files[choice - 1]
                file_path = os.path.join(current_dir, chosen_file)
                if os.path.isfile(file_path):
                    # Check if it's a video file
                    is_video = file_path.lower().endswith(('.mp4', '.avi', '.mov', '.mkv', '.wmv', '.flv', '.webm'))
                    
                    if is_video and display_available:
                        print(f"\n🎬 Processing video: {chosen_file}")
                        print("Press 'q' in the video window to quit")
                        command = f"python detect.py --source '{file_path}' --view-img"
                    else:
                        print(f"\n📷 Processing image: {chosen_file}")
                        command = f"python detect.py --source '{file_path}'"
                    
                    print(f"Running command: {command}\n")
                    os.system(command)
                    print(f"\n✅ Results saved to ../Results folder")
                else:
                    print(f"Error: '{chosen_file}' is not a valid file.")
            else:
                print("Invalid choice. Please enter a valid number.")
        else:
            print("Invalid input. Please try again.")

if __name__ == "__main__":
    print("=" * 60)
    print("   Real-Time Traffic Sign Detection - Interactive Runner")
    print("=" * 60)
    run_detect()
