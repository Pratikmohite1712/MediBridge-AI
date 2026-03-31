import os
import glob

models_dir = 'models'
files = glob.glob(f"{models_dir}/*.py")

for file in files:
    with open(file, 'r', encoding='utf-8') as f:
        content = f.read()

    # Replacement 1: import
    content = content.replace('from sqlalchemy.dialects.postgresql import UUID', 'from sqlalchemy import Uuid')
    
    # Replacement 2: UUID(as_uuid=True)
    content = content.replace('UUID(as_uuid=True)', 'Uuid(as_uuid=True)')

    with open(file, 'w', encoding='utf-8') as f:
        f.write(content)
print("Models patched successfully for SQLite compatibility.")
