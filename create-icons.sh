#!/bin/bash

# Create placeholder icon files
# This creates simple colored squares as placeholders

# Create base64 encoded PNG data for a simple blue square
create_icon() {
    local size=$1
    local filename=$2
    
    # Create a simple SVG and convert it to PNG using base64
    # This is a LinkedIn blue colored square with search icon
    cat > temp_icon.svg << EOL
<svg xmlns="http://www.w3.org/2000/svg" width="$size" height="$size" viewBox="0 0 $size $size">
  <rect width="$size" height="$size" fill="#0077B5" rx="$(($size/8))"/>
  <g fill="none" stroke="white" stroke-width="$(($size/16))" stroke-linecap="round">
    <circle cx="$(($size*3/8))" cy="$(($size*3/8))" r="$(($size/8))"/>
    <path d="m$(($size*5/8)) $(($size*5/8)) L$(($size*3/4)) $(($size*3/4))"/>
  </g>
  <text x="$(($size/2))" y="$(($size*7/8))" font-family="Arial, sans-serif" font-size="$(($size/8))" fill="white" text-anchor="middle" font-weight="bold">JS</text>
</svg>
EOL
    
    echo "Created placeholder icon: $filename"
    mv temp_icon.svg "$filename"
}

# Create icons directory if it doesn't exist
mkdir -p icons

# Create different sized icons
create_icon 16 "icons/icon16.svg"
create_icon 32 "icons/icon32.svg"  
create_icon 48 "icons/icon48.svg"
create_icon 128 "icons/icon128.svg"

echo "Icon placeholders created. To use proper PNG icons:"
echo "1. Open generate-icons.html in your browser"
echo "2. Click 'Generate Icons' to download PNG versions"
echo "3. Move the downloaded PNG files to the icons/ directory"
echo "4. Remove the SVG files and update manifest.json if needed"
