const imageInput = document.getElementById("imageInput");
const uploadZone = document.getElementById("uploadZone");
const previewSection = document.getElementById("previewSection");
const inputPreview = document.getElementById("inputPreview");
const progress = document.getElementById("progress");
const resultCard = document.getElementById("resultCard");
const result = document.getElementById("result");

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
    this.style.borderColor = '#f5576c';
    this.style.background = '#fff0f2';
});

uploadZone.addEventListener('dragleave', function(e) {
    e.preventDefault();
    e.stopPropagation();
    this.style.borderColor = '#f093fb';
    this.style.background = '#fff8fd';
});

uploadZone.addEventListener('drop', function(e) {
    e.preventDefault();
    e.stopPropagation();
    this.style.borderColor = '#f093fb';
    this.style.background = '#fff8fd';
    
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

function speakMessage() {
    const text = result.textContent;
    if (text && text.length > 10) {
        speakText(text);
    } else {
        alert("❌ No message to read!");
    }
}

function speakText(text) {
    if ('speechSynthesis' in window) {
        speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.rate = 0.9;
        utterance.pitch = 1;
        utterance.volume = 1;
        speechSynthesis.speak(utterance);
    } else {
        alert("❌ Text-to-speech not supported in this browser.");
    }
}

function copyMessage() {
    const text = result.textContent;
    if (text && text.length > 10) {
        navigator.clipboard.writeText(text)
            .then(() => alert("✅ Message copied to clipboard!"))
            .catch(() => alert("❌ Failed to copy message."));
    } else {
        alert("❌ No message to copy!");
    }
}

function decode() {
    // Validation
    if (!imageInput.files || !imageInput.files[0]) {
        alert("❌ Please select an encoded image first!");
        return;
    }

    // Show loading
    progress.style.display = 'block';
    resultCard.style.display = 'none';
    
    // Scroll to progress
    progress.scrollIntoView({ behavior: 'smooth', block: 'center' });

    // Create form data
    const formData = new FormData();
    formData.append("image", imageInput.files[0]);

    // Send request
    fetch("/decode", { method: "POST", body: formData })
        .then(response => response.json())
        .then(data => {
            progress.style.display = 'none';
            
            if (data.success) {
                result.textContent = data.message;
                resultCard.style.display = 'block';
                
                // Scroll to result
                resultCard.scrollIntoView({ behavior: 'smooth', block: 'center' });
                
                // Auto-read message
                speakText(data.message);
            } else {
                alert("❌ No hidden message found in this image!");
            }
        })
        .catch(error => {
            progress.style.display = 'none';
            alert("❌ Connection error. Please try again.");
            console.error(error);
        });
}
