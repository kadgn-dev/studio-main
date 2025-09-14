#!/bin/bash
set -e  # Exit on error

# Create and activate conda environment if it doesn't exist
if ! conda env list | grep -q "^neura.*tradic"; then
    echo "Creating conda environment..."
    conda env create -f environment.yml
else
    echo "Conda environment already exists. Updating..."
    conda env update -f environment.yml --prune
fi

# Activate the environment
# Note: This might not work in non-interactive shells
eval "$(conda shell.bash hook)"
conda activate neuratradic_dashboard

# Install Node.js dependencies
echo "Installing Node.js dependencies..."
npm install

# Install additional required packages
echo "Installing additional required packages..."
npm install --save-dev @types/node webpack-nonce crypto-browserify stream-browserify buffer

# Set up pre-commit hooks
echo "Setting up pre-commit hooks..."
npm run pre-commit:install

# Build the project
echo "Building the project..."
npm run build

echo "✅ Setup complete! You can now start the development server with 'npm run dev'"
echo "To activate the environment in a new terminal, run: conda activate neuratradic_dashboard"
