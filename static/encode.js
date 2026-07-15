const imageInput = document.getElementById("imageInput");
const uploadZone = document.getElementById("uploadZone");
const previewSection = document.getElementById("previewSection");
const inputPreview = document.getElementById("inputPreview");
const message = document.getElementById("message");
const outname = document.getElementById("outname");
const progress = document.getElementById("progress");
const resultCard = document.getElementById("resultCard");
const outputPreview = document.getElementById("outputPreview");

// Handle file selection
imageInput.addEventListener('change', function() {
    if (this.files && this.files[0]) {
        showPreview(this.files[0]);
    }
});

// Drag and drop
uploadZone.addEventListener('dragover', function(e) {
    e.preventDefault();
    e.stopPropagation();
    this.style.borderColor = '#764ba2';
    this.style.background = '#f0f2ff';
});

uploadZone.addEventListener('dragleave', function(e) {
    e.preventDefault();
    e.stopPropagation();
    this.style.borderColor = '#667eea';
    this.style.background = '#f8f9ff';
});

uploadZone.addEventListener('drop', function(e) {
    e.preventDefault();
    e.stopPropagation();
    this.style.borderColor = '#667eea';
    this.style.background = '#f8f9ff';
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
        imageInput.files = e.dataTransfer.files;
        showPreview(e.dataTransfer.files[0]);
    }
});

function showPreview(file) {
    const reader = new FileReader();
    reader.onload = function(e) {
        inputPreview.src = e.target.result;
        uploadZone.style.display = 'none';
        previewSection.style.display = 'block';
    };
    reader.readAsDataURL(file);
}

function useVoice() {
    if ('webkitSpeechRecognition' in window) {
        const recognition = new webkitSpeechRecognition();
        recognition.lang = "en-US";
        recognition.continuous = false;
        recognition.interimResults = false;
        
        recognition.onstart = function() {
            message.placeholder = "🎤 Listening...";
        };
        
        recognition.onresult = function(e) {
            message.value = e.results[0][0].transcript;
            message.placeholder = "Type your secret message here...";
        };
        
        recognition.onerror = function() {
            alert("❌ Voice input failed. Please try again or type manually.");
            message.placeholder = "Type your secret message here...";
        };
        
        recognition.start();
    } else {
        alert("❌ Voice input not supported in this browser. Please use Chrome.");
    }
}

function encode() {
    // Validation
    if (!imageInput.files || !imageInput.files[0]) {
        alert("❌ Please select an image first!");
        return;
    }
    
    if (!message.value.trim()) {
        alert("❌ Please enter a message to hide!");
        return;
    }
    
    if (!outname.value.trim()) {
        outname.value = "secret_image.png";
    }

    // Show loading
    progress.style.display = 'block';
    resultCard.style.display = 'none';
    
    // Scroll to progress
    progress.scrollIntoView({ behavior: 'smooth', block: 'center' });

    // Create form data
    const formData = new FormData();
    formData.append("image", imageInput.files[0]);
    formData.append("message", message.value);
    formData.append("outname", outname.value);

    // Send request
    fetch("/encode", { method: "POST", body: formData })
        .then(response => response.json())
        .then(data => {
            progress.style.display = 'none';
            
            if (data.success) {
                const previewUrl = data.preview || data.output;
                outputPreview.src = previewUrl + "?t=" + Date.now();
                resultCard.style.display = 'block';
                
                // Scroll to result
                resultCard.scrollIntoView({ behavior: 'smooth', block: 'center' });
            } else {
                alert("❌ Encoding failed: " + (data.error || "Unknown error"));
            }
        })
        .catch(error => {
            progress.style.display = 'none';
            alert("❌ Connection error. Please try again.");
            console.error(error);
        });
}
