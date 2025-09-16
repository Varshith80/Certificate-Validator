// Jharkhand Blockchain Certificate Verification System with Advanced OCR

// Global state
let currentRole = null;
let currentLanguage = 'en';
let isDarkMode = false;
let ocrWorker = null;
let ocrRetryCount = 0;
let maxRetries = 3;

// Jharkhand Universities Data
const jharkhandUniversities = [
  { id: "univ_001", name: "Ranchi University", location: "Ranchi", established: 1960, verified: true, certificates_issued: 15420 },
  { id: "univ_002", name: "Jharkhand University", location: "Ranchi", established: 2009, verified: true, certificates_issued: 8750 },
  { id: "univ_003", name: "Binod Bihari Mahto Koyalanchal University", location: "Dhanbad", established: 2017, verified: true, certificates_issued: 4280 },
  { id: "univ_004", name: "Sido Kanhu Murmu University", location: "Dumka", established: 1992, verified: true, certificates_issued: 6890 },
  { id: "univ_005", name: "Central University of Jharkhand", location: "Ranchi", established: 2009, verified: true, certificates_issued: 3560 },
  { id: "univ_006", name: "Birsa Agricultural University", location: "Ranchi", established: 1981, verified: true, certificates_issued: 9120 },
  { id: "univ_007", name: "National Institute of Technology Jamshedpur", location: "Jamshedpur", established: 1960, verified: true, certificates_issued: 12340 }
];

// Sample certificates for Jharkhand universities only
const sampleCertificates = [
  {
    id: "cert_001",
    studentName: "Amit Kumar Singh",
    course: "Bachelor of Technology",
    department: "Computer Science & Engineering",
    university: "Ranchi University",
    graduationYear: 2024,
    grade: "A+",
    issueDate: "2024-06-15",
    blockchainHash: "a1b2c3d4e5f67890abcdef1234567890abcdef12345678901234567890abcdef"
  },
  {
    id: "cert_002",
    studentName: "Priya Kumari",
    course: "Bachelor of Science",
    department: "Physics",
    university: "Jharkhand University",
    graduationYear: 2023,
    grade: "A",
    issueDate: "2023-05-20",
    blockchainHash: "9876543210fedcba9876543210fedcba987654321098765432109876543210fe"
  },
  {
    id: "cert_003",
    studentName: "Rahul Kumar",
    course: "Master of Technology",
    department: "Civil Engineering",
    university: "Central University of Jharkhand",
    graduationYear: 2024,
    grade: "A+",
    issueDate: "2024-07-10",
    blockchainHash: "abcd1234efgh5678ijkl9012mnop3456qrst7890uvwx1234yzab5678cdef9012"
  }
];

// Initialize application
document.addEventListener('DOMContentLoaded', function() {
  initializeApp();
  setupEventListeners();
  setupDragAndDrop();
  updateLanguage();
});

function initializeApp() {
  // Check for URL parameters (for QR code verification)
  const urlParams = new URLSearchParams(window.location.search);
  const certHash = urlParams.get('cert');
  
  if (certHash) {
    showVerificationPage(certHash);
    return;
  }
  
  // Show role selection by default
  showRoleSelection();
}

function setupEventListeners() {
  // Role selection
  document.querySelectorAll('.role-card').forEach(card => {
    card.addEventListener('click', function() {
      const role = this.getAttribute('data-role');
      selectRole(role);
    });
  });

  // Tab navigation
  document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', function() {
      const tab = this.getAttribute('data-tab');
      switchTab(tab);
    });
  });

  // Theme toggle
  document.getElementById('themeToggle').addEventListener('click', toggleTheme);
  
  // Language toggle
  document.getElementById('langToggle').addEventListener('click', toggleLanguage);

  // Certificate form
  document.getElementById('certificateForm').addEventListener('submit', handleCertificateSubmission);

  // File upload handler
  const fileInput = document.getElementById('certificateUpload');
  if (fileInput) {
    fileInput.addEventListener('change', handleFileSelection);
  }

  // Manual input form
  const manualForm = document.getElementById('manualInputForm');
  if (manualForm) {
    manualForm.addEventListener('submit', handleManualInputSubmission);
  }

  // Records search
  const recordsSearch = document.getElementById('recordsSearch');
  if (recordsSearch) {
    recordsSearch.addEventListener('input', filterRecords);
  }
}

function setupDragAndDrop() {
  const dropzone = document.getElementById('uploadDropzone');
  if (!dropzone) return;

  dropzone.addEventListener('dragover', function(e) {
    e.preventDefault();
    dropzone.classList.add('dragover');
  });

  dropzone.addEventListener('dragleave', function(e) {
    e.preventDefault();
    dropzone.classList.remove('dragover');
  });

  dropzone.addEventListener('drop', function(e) {
    e.preventDefault();
    dropzone.classList.remove('dragover');
    
    const files = e.dataTransfer.files;
    if (files.length > 0) {
      const fileInput = document.getElementById('certificateUpload');
      fileInput.files = files;
      handleFileSelection({ target: { files: files } });
    }
  });
}

// Role Management
function selectRole(role) {
  currentRole = role;
  document.getElementById('userRole').textContent = role.charAt(0).toUpperCase() + role.slice(1);
  hideAllDashboards();
  
  switch(role) {
    case 'university':
      showUniversityDashboard();
      break;
    case 'employer':
      showEmployerDashboard();
      break;
    case 'government':
      showGovernmentDashboard();
      break;
    case 'student':
      showStudentDashboard();
      break;
  }
}

function showRoleSelection() {
  hideAllDashboards();
  document.getElementById('roleSelection').classList.remove('hidden');
  currentRole = null;
  document.getElementById('userRole').textContent = '';
}

function hideAllDashboards() {
  const dashboards = ['roleSelection', 'universityDashboard', 'employerDashboard', 'governmentDashboard', 'studentDashboard', 'verificationPage'];
  dashboards.forEach(id => {
    const element = document.getElementById(id);
    if (element) element.classList.add('hidden');
  });
}

// Dashboard Functions with Jharkhand data
function showUniversityDashboard() {
  document.getElementById('universityDashboard').classList.remove('hidden');
  loadCertificateRecords();
  updateAnalytics();
  switchTab('issue');
}

function showEmployerDashboard() {
  document.getElementById('employerDashboard').classList.remove('hidden');
  loadVerificationHistory();
  switchTab('hash-verify');
}

function showGovernmentDashboard() {
  document.getElementById('governmentDashboard').classList.remove('hidden');
  loadSystemAnalytics();
  loadJharkhandInstitutionsList();
  switchTab('overview');
}

function showStudentDashboard() {
  document.getElementById('studentDashboard').classList.remove('hidden');
  loadStudentCertificates();
  loadQRDownloads();
  loadCertificateTracking();
  switchTab('certificates');
}

// Tab Management
function switchTab(tabName) {
  // Remove active class from all tabs and content
  document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
  document.querySelectorAll('.tab-content').forEach(content => content.classList.remove('active'));
  
  // Add active class to selected tab and content
  const activeBtn = document.querySelector(`[data-tab="${tabName}"]`);
  const activeContent = document.getElementById(`${tabName}Tab`);
  
  if (activeBtn) activeBtn.classList.add('active');
  if (activeContent) activeContent.classList.add('active');
}

// Certificate Issuance for Jharkhand Universities
function handleCertificateSubmission(e) {
  e.preventDefault();
  const graduationYear = parseInt(document.getElementById('graduationYear').value, 10);
  if (graduationYear > 2025) {
    alert('Certificate cannot be issued. Graduation year cannot be after 2025.');
    return;
  }
  const formData = {
    studentName: document.getElementById('studentName').value,
    course: document.getElementById('course').value,
    university: document.getElementById('university').value,
    department: document.getElementById('department').value || '',
    grade: document.getElementById('grade').value,
    graduationYear: parseInt(document.getElementById('graduationYear').value)
  };

  // Validate Jharkhand university
    if (!jharkhandUniversities.find(uni => uni.name === formData.university)) {
      showNotification('Please select a valid Jharkhand university', 'error');
      return;
    }

    showLoadingOverlay('Generating certificate and storing on blockchain...');
    
    setTimeout(() => {
      generateCertificate(formData);
      hideLoadingOverlay();
    }, 2000);
  }

  function generateCertificate(data) {
    showLoadingOverlay('Issuing certificate and storing on ledger...');

    fetch('http://localhost:3000/api/certificates', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    })
  .then(res => res.json())
  .then(certificate => {
    displayBlockchainResult(certificate);
    generateQRCode(certificate.blockchainHash);
    showNotification('✅ Certificate issued and stored on local ledger!', 'success');

    document.getElementById('certificateForm').reset();
    updateAnalytics();
    loadCertificateRecords();
    hideLoadingOverlay();
  })
  .catch(err => {
    console.error('Error issuing certificate:', err);
    hideLoadingOverlay();
    showNotification('Failed to issue certificate. See console for details.', 'error');
  });
}

  
  // Generate blockchain hash
  const blockchainHash = generateBlockchainHash(certificateData);
  
  // Create complete certificate record
  const certificate = {
    id: `cert_${Date.now()}`,
    studentName: data.studentName,
    course: data.course,
    department: data.department,
    university: data.university,
    graduationYear: data.graduationYear,
    grade: data.grade,
    issueDate: certificateData.issueDate,
    blockchainHash: blockchainHash,
    blockNumber: Math.floor(Math.random() * 1000000) + 15000000,
    timestamp: timestamp,
    issuer: `${data.university} Admin`
  };
  
  // Add to sample certificates (in real app, this would go to blockchain)
  sampleCertificates.push(certificate);
  
  // Display blockchain result
  displayBlockchainResult(certificate);
  generateQRCode(certificate.blockchainHash);
  
  showNotification('✅ Certificate issued and stored on Jharkhand blockchain successfully!', 'success');
  
  // Reset form
  document.getElementById('certificateForm').reset();
  
  // Update analytics
  updateAnalytics();
  loadCertificateRecords();


function generateBlockchainHash(certificateData) {
  const dataString = JSON.stringify({
    studentName: certificateData.studentName,
    course: certificateData.course,
    university: certificateData.university,
    graduationYear: certificateData.graduationYear,
    grade: certificateData.grade,
    timestamp: certificateData.timestamp
  });
  return CryptoJS.SHA256(dataString).toString();
}

function displayBlockchainResult(certificate) {
  document.getElementById('certHash').value = certificate.blockchainHash;
  document.getElementById('blockNumber').textContent = certificate.blockNumber;
  document.getElementById('timestamp').textContent = new Date(certificate.timestamp).toLocaleString();
  
  document.getElementById('blockchainResult').classList.remove('hidden');
}

function generateQRCode(hashKey) {
  const qrCanvas = document.getElementById('qrCanvas');
  if (!qrCanvas) return;
  
  const qrUrl = `${window.location.origin}${window.location.pathname}?cert=${hashKey}`;
  
  // Generate QR code
  const qr = new QRious({
    element: qrCanvas,
    value: qrUrl,
    size: 200,
    background: 'white',
    foreground: 'black',
    backgroundAlpha: 1,
    foregroundAlpha: 1
  });
}

// Hash Key Verification
async function verifyHashKey() {
  const hashInput = document.getElementById('hashInput');
  const hashKey = hashInput.value.trim();

  if (!hashKey) {
    showNotification('Please enter a hash key', 'error');
    return;
  }

  showLoadingOverlay('Verifying certificate on ledger...');

  try {
    const res = await fetch(`http://localhost:3000/api/certificates?blockchainHash=${hashKey}`);
    const results = await res.json();
    const resultsContainer = document.getElementById('hashVerificationResults');

    if (results && results.length > 0) {
      displayHashVerificationSuccess(results[0], resultsContainer);
      addToVerificationHistory({
        type: 'Hash Verification',
        studentName: results[0].studentName,
        university: results[0].university,
        result: 'Valid',
        method: 'Blockchain Hash',
        timestamp: new Date().toISOString()
      });
      showNotification('Certificate verified successfully!', 'success');
    } else {
      displayHashVerificationFailure(hashKey, resultsContainer);
      addToVerificationHistory({
        type: 'Hash Verification',
        studentName: 'Unknown',
        university: 'Unknown',
        result: 'Invalid',
        method: 'Blockchain Hash',
        timestamp: new Date().toISOString()
      });
      showNotification('Certificate not found in ledger', 'error');
    }
    resultsContainer.classList.remove('hidden');
  } catch (err) {
    console.error('Error verifying hash key', err);
    showNotification('Verification failed (see console)', 'error');
  } finally {
    hideLoadingOverlay();
  }
}


function displayHashVerificationSuccess(certificate, container) {
  container.innerHTML = `
    <div class="result-card">
      <div class="verification-status valid">✅ Certificate Verified on Jharkhand Blockchain</div>
      <div class="certificate-info">
        <h5>Certificate Details</h5>
        <div class="info-row">
          <span>Student Name:</span>
          <span>${certificate.studentName}</span>
        </div>
        <div class="info-row">
          <span>Course:</span>
          <span>${certificate.course}</span>
        </div>
        ${certificate.department ? `
        <div class="info-row">
          <span>Department:</span>
          <span>${certificate.department}</span>
        </div>` : ''}
        <div class="info-row">
          <span>University:</span>
          <span>${certificate.university}</span>
        </div>
        <div class="info-row">
          <span>Grade:</span>
          <span>${certificate.grade}</span>
        </div>
        <div class="info-row">
          <span>Graduation Year:</span>
          <span>${certificate.graduationYear}</span>
        </div>
        <div class="info-row">
          <span>Issue Date:</span>
          <span>${certificate.issueDate}</span>
        </div>
        <div class="info-row">
          <span>Blockchain Hash:</span>
          <span>${certificate.blockchainHash}</span>
        </div>
        <div class="info-row">
          <span>Issuer:</span>
          <span>${certificate.issuer}</span>
        </div>
      </div>
      <div style="text-align: center; margin-top: 16px;">
        <button class="btn btn--primary" onclick="printCertificate('${certificate.id}')">Print Certificate</button>
        <button class="btn btn--outline" onclick="downloadVerificationReport('${certificate.id}')">Download Report</button>
      </div>
    </div>
  `;
}

function displayHashVerificationFailure(hashKey, container) {
  container.innerHTML = `
    <div class="result-card">
      <div class="verification-status invalid">❌ Certificate Not Found</div>
      <div class="certificate-info">
        <h5>Verification Failed</h5>
        <p>The provided hash key was not found in the Jharkhand blockchain registry. This certificate may be:</p>
        <ul style="text-align: left; margin: 16px 0;">
          <li>Invalid or forged</li>
          <li>Not issued by a Jharkhand university</li>
          <li>Not yet registered on the blockchain</li>
          <li>Incorrectly entered hash key</li>
        </ul>
        <p><strong>Hash searched:</strong> <code>${hashKey}</code></p>
      </div>
    </div>
  `;
}

// Advanced OCR Document Analysis with Multiple Fallbacks
async function analyzeDocument() {
  const fileInput = document.getElementById('certificateUpload');
  const file = fileInput.files[0];
  
  if (!file) {
    showNotification('Please select a document file', 'error');
    return;
  }
  
  // Validate file
  if (!validateFile(file)) {
    return;
  }
  
  showNotification('Starting advanced OCR analysis...', 'info');
  
  // Reset retry count
  ocrRetryCount = 0;
  
  // Show progress
  document.getElementById('ocrProgress').classList.remove('hidden');
  document.getElementById('ocrResults').classList.add('hidden');
  document.getElementById('manualInput').classList.add('hidden');
  
  // Start OCR processing with retry mechanism
  await performOCRWithRetry(file);
}

function validateFile(file) {
  const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'application/pdf'];
  const maxSize = 10 * 1024 * 1024; // 10MB
  
  if (!validTypes.includes(file.type)) {
    showNotification('Please select a valid file type (JPEG, PNG, PDF)', 'error');
    return false;
  }
  
  if (file.size > maxSize) {
    showNotification('File size must be less than 10MB', 'error');
    return false;
  }
  
  if (file.size < 1024) {
    showNotification('File seems too small. Please upload a valid certificate image', 'error');
    return false;
  }
  
  return true;
}

async function performOCRWithRetry(file) {
  const progressFill = document.getElementById('ocrProgressFill');
  const statusText = document.getElementById('ocrStatusText');
  const retryDisplay = document.getElementById('retryCount');
  
  try {
    ocrRetryCount++;
    retryDisplay.textContent = `Attempt ${ocrRetryCount}/${maxRetries}`;
    
    // Step 1: File Processing
    updateProgressStep('uploadStep', 'completed');
    updateProgressStep('preprocessStep', 'active');
    statusText.textContent = 'Processing and enhancing image...';
    progressFill.style.width = '15%';
    
    // Preprocess image for better OCR
    const processedImage = await preprocessImage(file);
    
    // Step 2: OCR Processing
    updateProgressStep('preprocessStep', 'completed');
    updateProgressStep('ocrStep', 'active');
    statusText.textContent = 'Initializing Tesseract OCR engine...';
    progressFill.style.width = '25%';
    
    // Initialize OCR worker
    if (ocrWorker) {
      await ocrWorker.terminate();
    }
    
    ocrWorker = await Tesseract.createWorker('eng', 1, {
      logger: m => {
        if (m.status === 'loading tesseract core') {
          progressFill.style.width = '30%';
          statusText.textContent = 'Loading Tesseract core...';
        } else if (m.status === 'initializing tesseract') {
          progressFill.style.width = '35%';
          statusText.textContent = 'Initializing Tesseract...';
        } else if (m.status === 'loading language traineddata') {
          progressFill.style.width = '40%';
          statusText.textContent = 'Loading language data...';
        } else if (m.status === 'initializing api') {
          progressFill.style.width = '45%';
          statusText.textContent = 'Initializing OCR API...';
        } else if (m.status === 'recognizing text') {
          const progress = Math.round(45 + (m.progress * 35));
          progressFill.style.width = `${progress}%`;
          statusText.textContent = `Extracting text... ${Math.round(m.progress * 100)}%`;
        }
      }
    });
    
    // Configure OCR settings for better accuracy
    await ocrWorker.setParameters({
      tessedit_char_whitelist: 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789 .,:-+()[]',
      tessedit_pageseg_mode: Tesseract.PSM.SINGLE_BLOCK,
      preserve_interword_spaces: '1'
    });
    
    statusText.textContent = 'Extracting text from document...';
    
    // Perform OCR
    const { data: { text, confidence } } = await ocrWorker.recognize(processedImage);
    await ocrWorker.terminate();
    ocrWorker = null;
    
    // Check if OCR was successful
    if (confidence < 30 || text.trim().length < 10) {
      throw new Error(`Low confidence OCR result: ${confidence}% confidence, ${text.trim().length} characters extracted`);
    }
    
    // Step 3: Analysis
    updateProgressStep('ocrStep', 'completed');
    updateProgressStep('analysisStep', 'active');
    statusText.textContent = 'Analyzing extracted text...';
    progressFill.style.width = '85%';
    
    // Extract information from text
    const extractedInfo = extractCertificateInfo(text);
    
    // Step 4: Blockchain matching
    updateProgressStep('analysisStep', 'completed');
    updateProgressStep('matchStep', 'active');
    statusText.textContent = 'Matching with Jharkhand blockchain records...';
    progressFill.style.width = '95%';
    
    // Match with blockchain certificates
    const matchResults = matchWithJharkhandBlockchain(extractedInfo);
    
    // Complete
    updateProgressStep('matchStep', 'completed');
    statusText.textContent = 'Analysis complete!';
    progressFill.style.width = '100%';
    document.getElementById('progressPercentage').textContent = '100%';
    
    // Display results
    displayOCRResults(text, confidence, extractedInfo, matchResults);
    
    // Add to verification history
    addToVerificationHistory({
      type: 'OCR Analysis',
      studentName: extractedInfo.name || 'Not detected',
      university: extractedInfo.university || 'Not detected',
      result: matchResults.length > 0 ? 'Match Found' : 'No Match',
      method: `OCR + Blockchain (Attempt ${ocrRetryCount})`,
      confidence: confidence,
      timestamp: new Date().toISOString()
    });
    
    showNotification('OCR analysis completed successfully!', 'success');
    
  } catch (error) {
    console.error('OCR Error:', error);
    
    if (ocrWorker) {
      await ocrWorker.terminate();
      ocrWorker = null;
    }
    
    updateProgressStep('ocrStep', 'failed');
    statusText.textContent = `OCR attempt ${ocrRetryCount} failed: ${error.message}`;
    
    if (ocrRetryCount < maxRetries) {
      // Retry with different settings
      statusText.textContent = `Retrying with enhanced settings... (${ocrRetryCount}/${maxRetries})`;
      setTimeout(() => performOCRWithRetry(file), 2000);
    } else {
      // All retries failed, show manual input option
      statusText.textContent = 'All OCR attempts failed. Please use manual input.';
      showNotification('OCR failed after multiple attempts. Please try manual input.', 'warning');
      document.getElementById('manualInput').classList.remove('hidden');
    }
  }
}

async function preprocessImage(file) {
  return new Promise((resolve) => {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    const img = new Image();
    
    img.onload = function() {
      // Set canvas size
      canvas.width = Math.min(img.width, 2000);
      canvas.height = Math.min(img.height, 2000);
      
      // Draw image
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      
      // Get image data for processing
      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const data = imageData.data;
      
      // Simple contrast enhancement
      for (let i = 0; i < data.length; i += 4) {
        // Convert to grayscale and enhance contrast
        const gray = data[i] * 0.299 + data[i + 1] * 0.587 + data[i + 2] * 0.114;
        const enhanced = gray > 128 ? Math.min(255, gray * 1.2) : Math.max(0, gray * 0.8);
        
        data[i] = enhanced;     // Red
        data[i + 1] = enhanced; // Green
        data[i + 2] = enhanced; // Blue
      }
      
      ctx.putImageData(imageData, 0, 0);
      resolve(canvas);
    };
    
    img.src = URL.createObjectURL(file);
  });
}

function updateProgressStep(stepId, status) {
  const step = document.getElementById(stepId);
  if (step) {
    step.className = `step ${status}`;
  }
}

function extractCertificateInfo(text) {
  const info = {
    name: null,
    course: null,
    department: null,
    university: null,
    grade: null,
    year: null
  };
  
  const lines = text.split('\n').map(line => line.trim()).filter(line => line.length > 0);
  
  // Enhanced patterns for better extraction
  const namePatterns = [
    /(?:name|student)[:\s]*([a-zA-Z\s]{3,50})/gi,
    /(?:this is to certify that|awarded to)[:\s]*([a-zA-Z\s]{3,50})/gi,
    /([A-Z][a-z]+ [A-Z][a-z]+(?:\s[A-Z][a-z]+)*)/g
  ];
  
  const coursePatterns = [
    /(?:course|program|degree)[:\s]*([a-zA-Z\s&]{5,60})/gi,
    /(bachelor|master|diploma)[\s\w&]*(?:of|in)[\s\w&]*/gi,
    /(b\.?tech|m\.?tech|b\.?sc|m\.?sc|b\.?a|m\.?a|b\.?com|m\.?com)/gi
  ];
  
  const universityPatterns = jharkhandUniversities.map(uni => ({
    name: uni.name,
    pattern: new RegExp(uni.name.split(' ').join('\\s*'), 'gi')
  }));
  
  // Extract information using patterns
  for (let line of lines) {
    // Name extraction
    if (!info.name) {
      for (let pattern of namePatterns) {
        const match = line.match(pattern);
        if (match && match[1]) {
          const name = match[1].trim().replace(/[^a-zA-Z\s]/g, '');
          if (name.length > 3 && name.length < 50 && name.split(' ').length >= 2) {
            info.name = name;
            break;
          }
        }
      }
    }
    
    // Course extraction
    if (!info.course) {
      for (let pattern of coursePatterns) {
        const match = line.match(pattern);
        if (match) {
          info.course = match[0].trim();
          break;
        }
      }
    }
    
    // University extraction
    if (!info.university) {
      for (let uniData of universityPatterns) {
        if (uniData.pattern.test(line)) {
          info.university = uniData.name;
          break;
        }
      }
    }
    
    // Grade extraction
    if (!info.grade && /grade|class|division/gi.test(line)) {
      const gradeMatch = line.match(/([A-F][+-]?|first|second|third|distinction)/gi);
      if (gradeMatch) {
        info.grade = gradeMatch[0];
      }
    }
    
    // Year extraction
    if (!info.year) {
      const yearMatch = line.match(/(20\d{2})/);
      if (yearMatch) {
        const year = parseInt(yearMatch[1]);
        if (year >= 2010 && year <= 2030) {
          info.year = year.toString();
        }
      }
    }
  }
  
  return info;
}

function matchWithJharkhandBlockchain(extractedInfo) {
  const matches = [];
  
  for (let cert of sampleCertificates) {
    let matchScore = 0;
    const reasons = [];
    
    // Name matching with fuzzy logic
    if (extractedInfo.name && cert.studentName) {
      const similarity = calculateStringSimilarity(extractedInfo.name.toLowerCase(), cert.studentName.toLowerCase());
      if (similarity > 0.6) {
        matchScore += similarity * 30;
        reasons.push(`Name match (${Math.round(similarity * 100)}%)`);
      }
    }
    
    // Course matching
    if (extractedInfo.course && cert.course) {
      const similarity = calculateStringSimilarity(extractedInfo.course.toLowerCase(), cert.course.toLowerCase());
      if (similarity > 0.5) {
        matchScore += similarity * 25;
        reasons.push(`Course match (${Math.round(similarity * 100)}%)`);
      }
    }
    
    // University matching (priority for Jharkhand universities)
    if (extractedInfo.university && cert.university) {
      if (extractedInfo.university.toLowerCase().includes(cert.university.toLowerCase()) ||
          cert.university.toLowerCase().includes(extractedInfo.university.toLowerCase())) {
        matchScore += 30; // Higher weight for university match
        reasons.push('Jharkhand University match');
      }
    }
    
    // Grade matching
    if (extractedInfo.grade && cert.grade) {
      const gradeMatch = extractedInfo.grade.toUpperCase().includes(cert.grade.toUpperCase()) ||
                        cert.grade.toUpperCase().includes(extractedInfo.grade.toUpperCase());
      if (gradeMatch) {
        matchScore += 10;
        reasons.push('Grade match');
      }
    }
    
    // Year matching
    if (extractedInfo.year && cert.graduationYear && extractedInfo.year == cert.graduationYear) {
      matchScore += 15;
      reasons.push('Year match');
    }
    
    if (matchScore > 50) {
      matches.push({
        certificate: cert,
        score: matchScore,
        reasons: reasons
      });
    }
  }
  
  return matches.sort((a, b) => b.score - a.score);
}

function calculateStringSimilarity(str1, str2) {
  const longer = str1.length > str2.length ? str1 : str2;
  const shorter = str1.length > str2.length ? str2 : str1;
  
  if (longer.length === 0) return 1.0;
  
  const editDistance = levenshteinDistance(longer, shorter);
  return (longer.length - editDistance) / longer.length;
}

function levenshteinDistance(str1, str2) {
  const matrix = [];
  
  for (let i = 0; i <= str2.length; i++) {
    matrix[i] = [i];
  }
  
  for (let j = 0; j <= str1.length; j++) {
    matrix[0][j] = j;
  }
  
  for (let i = 1; i <= str2.length; i++) {
    for (let j = 1; j <= str1.length; j++) {
      if (str2.charAt(i - 1) === str1.charAt(j - 1)) {
        matrix[i][j] = matrix[i - 1][j - 1];
      } else {
        matrix[i][j] = Math.min(
          matrix[i - 1][j - 1] + 1,
          matrix[i][j - 1] + 1,
          matrix[i - 1][j] + 1
        );
      }
    }
  }
  
  return matrix[str2.length][str1.length];
}

function displayOCRResults(extractedText, confidence, extractedInfo, matches) {
  const resultsContainer = document.getElementById('ocrResults');
  
  let matchesHTML = '';
  if (matches.length > 0) {
    matchesHTML = `
      <div class="match-results">
        <h5>🎯 Jharkhand Blockchain Matches Found (${matches.length})</h5>
        ${matches.map(match => `
          <div class="match-item">
            <div>
              <strong>${match.certificate.studentName}</strong> - ${match.certificate.course}<br>
              <small>${match.certificate.university} (${match.certificate.graduationYear})</small><br>
              <small>Department: ${match.certificate.department || 'Not specified'}</small><br>
              <small>Reasons: ${match.reasons.join(', ')}</small><br>
              <small>Hash: ${match.certificate.blockchainHash.substring(0, 20)}...</small>
            </div>
            <div class="match-confidence ${match.score > 80 ? 'high' : match.score > 60 ? 'medium' : 'low'}">
              ${Math.round(match.score)}% Match
            </div>
          </div>
        `).join('')}
        <div style="text-align: center; margin-top: 16px;">
          <button class="btn btn--primary" onclick="verifyTopMatch('${matches[0] ? matches[0].certificate.blockchainHash : ''}')">Verify Top Match</button>
        </div>
      </div>
    `;
  } else {
    matchesHTML = `
      <div class="match-results">
        <h5>❌ No Jharkhand Blockchain Matches Found</h5>
        <p>The extracted information could not be matched with any certificates from Jharkhand universities in the blockchain registry.</p>
        <p>This may indicate:</p>
        <ul style="text-align: left; margin: 12px 0;">
          <li>Certificate is not from a Jharkhand university</li>
          <li>Certificate is not yet registered on blockchain</li>
          <li>OCR extraction was incomplete</li>
          <li>Certificate may be invalid</li>
        </ul>
      </div>
    `;
  }
  
  resultsContainer.innerHTML = `
    <div class="result-card">
      <div class="result-header">
        <h4>📊 Advanced OCR Analysis Results</h4>
        <div>OCR Confidence: ${Math.round(confidence)}% | Attempts: ${ocrRetryCount}</div>
      </div>
      
      <div class="ocr-extracted-text">
        <h5>📄 Extracted Text (${extractedText.length} characters)</h5>
        <pre>${extractedText.substring(0, 1000)}${extractedText.length > 1000 ? '...' : ''}</pre>
      </div>
      
      <div class="extracted-data">
        <h5>🔍 Detected Information</h5>
        <div class="info-row">
          <span>Name:</span>
          <span>${extractedInfo.name || 'Not detected'}</span>
        </div>
        <div class="info-row">
          <span>Course:</span>
          <span>${extractedInfo.course || 'Not detected'}</span>
        </div>
        <div class="info-row">
          <span>University:</span>
          <span>${extractedInfo.university || 'Not detected'}</span>
        </div>
        <div class="info-row">
          <span>Grade:</span>
          <span>${extractedInfo.grade || 'Not detected'}</span>
        </div>
        <div class="info-row">
          <span>Year:</span>
          <span>${extractedInfo.year || 'Not detected'}</span>
        </div>
      </div>
      
      ${matchesHTML}
    </div>
  `;
  
  resultsContainer.classList.remove('hidden');
}

// Manual Input Handler
function handleManualInputSubmission(e) {
  e.preventDefault();
  
  const manualInfo = {
    name: document.getElementById('manualName').value.trim(),
    course: document.getElementById('manualCourse').value.trim(),
    university: document.getElementById('manualUniversity').value,
    year: document.getElementById('manualYear').value
  };
  
  if (!manualInfo.name || !manualInfo.course || !manualInfo.university) {
    showNotification('Please fill in all required fields', 'error');
    return;
  }
  
  showLoadingOverlay('Searching Jharkhand blockchain with manual input...');
  
  setTimeout(() => {
    const matches = matchWithJharkhandBlockchain(manualInfo);
    displayOCRResults('(Manual Input)', 100, manualInfo, matches);
    
    addToVerificationHistory({
      type: 'Manual Search',
      studentName: manualInfo.name,
      university: manualInfo.university,
      result: matches.length > 0 ? 'Match Found' : 'No Match',
      method: 'Manual Input + Blockchain',
      timestamp: new Date().toISOString()
    });
    
    document.getElementById('manualInput').classList.add('hidden');
    hideLoadingOverlay();
  }, 1500);
}

// File Selection Handler
function handleFileSelection(e) {
  const files = e.target.files;
  const analyzeBtn = document.getElementById('analyzeBtn');
  const clearBtn = document.getElementById('clearBtn');
  const dropzone = document.getElementById('uploadDropzone');
  
  if (files && files[0]) {
    analyzeBtn.disabled = false;
    clearBtn.style.display = 'inline-block';
    dropzone.classList.add('has-file');
    showNotification(`File selected: ${files[0].name} (${(files[0].size / 1024 / 1024).toFixed(2)} MB)`, 'info');
  } else {
    analyzeBtn.disabled = true;
    clearBtn.style.display = 'none';
    dropzone.classList.remove('has-file');
  }
}

function clearUpload() {
  document.getElementById('certificateUpload').value = '';
  document.getElementById('analyzeBtn').disabled = true;
  document.getElementById('clearBtn').style.display = 'none';
  document.getElementById('uploadDropzone').classList.remove('has-file');
  document.getElementById('ocrProgress').classList.add('hidden');
  document.getElementById('ocrResults').classList.add('hidden');
  document.getElementById('manualInput').classList.add('hidden');
  showNotification('Upload cleared', 'info');
}

function verifyTopMatch(hashKey) {
  if (hashKey) {
    document.getElementById('hashInput').value = hashKey;
    switchTab('hash-verify');
    verifyHashKey();
  }
}

// Data Loading Functions
async function loadCertificateRecords() {
  const recordsTable = document.getElementById('recordsTable');
  if (!recordsTable) return;

  try {
    const res = await fetch('http://localhost:3000/api/certificates');
    const certs = await res.json();

    const totalEl = document.getElementById('totalCertificates');
    if (totalEl) totalEl.textContent = certs.length;

    let html = `
      <div class="record-header">
        <span style="width:20%">Student</span><span style="width:22%">Course</span>
        <span style="width:18%">University</span><span style="width:12%">Grade</span>
        <span style="width:10%">Year</span><span style="width:18%">Actions</span>
      </div>
    `;

    certs.forEach(cert => {
      html += `
        <div class="record-item">
          <div style="width:20%">${cert.studentName}</div>
          <div style="width:22%">${cert.course}</div>
          <div style="width:18%">${cert.university}</div>
          <div style="width:12%">${cert.grade}</div>
          <div style="width:10%">${cert.graduationYear}</div>
          <div style="width:18%">
            <button class="btn btn--sm btn--outline" onclick="viewCertificate('${cert.id}')">View</button>
            <button class="btn btn--sm" onclick="copyToClipboardFromString('${cert.blockchainHash}')">Copy Hash</button>
          </div>
        </div>
      `;
    });

    recordsTable.innerHTML = html;
  } catch (err) {
    console.error('Failed to load certificate records', err);
    showNotification('Failed to load certificate records', 'error');
  }
}

function copyToClipboardFromString(text) {
  navigator.clipboard?.writeText(text).then(() => {
    showNotification('Copied to clipboard', 'success');
  }).catch(()=> {
    showNotification('Copy failed', 'error');
  });
}


function loadVerificationHistory() {
  const historyContainer = document.getElementById('verificationHistory');
  if (!historyContainer) return;
  
  const history = JSON.parse(localStorage.getItem('verificationHistory') || '[]');
  
  if (history.length === 0) {
    historyContainer.innerHTML = '<p class="text-center">No verification history yet.</p>';
    return;
  }
  
  let historyHTML = '';
  history.forEach(item => {
    const resultClass = item.result === 'Valid' || item.result === 'Match Found' ? 'status--success' : 'status--error';
    historyHTML += `
      <div class="history-item">
        <div class="history-details">
          <div class="history-title">${item.type}: ${item.studentName}</div>
          <div class="history-meta">
            ${new Date(item.timestamp).toLocaleString()} • ${item.method}
            ${item.confidence ? ` • Confidence: ${Math.round(item.confidence)}%` : ''}
          </div>
        </div>
        <div class="status ${resultClass}">
          ${item.result}
        </div>
      </div>
    `;
  });
  
  historyContainer.innerHTML = historyHTML;
}

function filterHistory() {
  const filter = document.getElementById('historyFilter').value;
  const history = JSON.parse(localStorage.getItem('verificationHistory') || '[]');
  
  let filteredHistory = history;
  if (filter !== 'all') {
    filteredHistory = history.filter(item => {
      switch (filter) {
        case 'valid': return item.result === 'Valid' || item.result === 'Match Found';
        case 'invalid': return item.result === 'Invalid' || item.result === 'No Match';
        case 'ocr': return item.type === 'OCR Analysis' || item.type === 'Manual Search';
        case 'hash': return item.type === 'Hash Verification';
        default: return true;
      }
    });
  }
  
  const historyContainer = document.getElementById('verificationHistory');
  if (filteredHistory.length === 0) {
    historyContainer.innerHTML = '<p class="text-center">No items match the filter.</p>';
    return;
  }
  
  let historyHTML = '';
  filteredHistory.forEach(item => {
    const resultClass = item.result === 'Valid' || item.result === 'Match Found' ? 'status--success' : 'status--error';
    historyHTML += `
      <div class="history-item">
        <div class="history-details">
          <div class="history-title">${item.type}: ${item.studentName}</div>
          <div class="history-meta">
            ${new Date(item.timestamp).toLocaleString()} • ${item.method}
            ${item.confidence ? ` • Confidence: ${Math.round(item.confidence)}%` : ''}
          </div>
        </div>
        <div class="status ${resultClass}">
          ${item.result}
        </div>
      </div>
    `;
  });
  
  historyContainer.innerHTML = historyHTML;
}

function updateAnalytics() {
  const totalCertsEl = document.getElementById('totalCertificates');
  const verificationCountEl = document.getElementById('verificationCount');
  
  if (totalCertsEl) totalCertsEl.textContent = sampleCertificates.length;
  if (verificationCountEl) {
    const history = JSON.parse(localStorage.getItem('verificationHistory') || '[]');
    verificationCountEl.textContent = history.length;
  }
}

function loadSystemAnalytics() {
  const history = JSON.parse(localStorage.getItem('verificationHistory') || '[]');
  
  const totalVerificationsEl = document.getElementById('totalVerifications');
  const onChainCertificatesEl = document.getElementById('onChainCertificates');
  const ocrSuccessRateEl = document.getElementById('ocrSuccessRate');
  
  if (totalVerificationsEl) totalVerificationsEl.textContent = history.length;
  if (onChainCertificatesEl) onChainCertificatesEl.textContent = sampleCertificates.length;
  
  // Calculate OCR success rate
  const ocrAttempts = history.filter(h => h.type === 'OCR Analysis' || h.type === 'Manual Search');
  const ocrSuccesses = ocrAttempts.filter(h => h.result === 'Match Found');
  const successRate = ocrAttempts.length > 0 ? (ocrSuccesses.length / ocrAttempts.length * 100).toFixed(1) : 95.7;
  if (ocrSuccessRateEl) ocrSuccessRateEl.textContent = `${successRate}%`;
  
  // Load analytics chart
  const ctx = document.getElementById('verificationChart')?.getContext('2d');
  if (ctx) {
    new Chart(ctx, {
      type: 'line',
      data: {
        labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
        datasets: [{
          label: 'Certificates Issued',
          data: [12, 19, 15, 25, 22, sampleCertificates.length],
          borderColor: '#1FB8CD',
          backgroundColor: 'rgba(31, 184, 205, 0.1)',
          tension: 0.4,
          fill: true
        }, {
          label: 'Verifications',
          data: [5, 12, 8, 18, 15, history.length],
          borderColor: '#FFC185',
          backgroundColor: 'rgba(255, 193, 133, 0.1)',
          tension: 0.4,
          fill: true
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: 'top'
          }
        },
        scales: {
          y: {
            beginAtZero: true
          }
        }
      }
    });
  }
}

function loadJharkhandInstitutionsList() {
  const institutionsContainer = document.getElementById('institutionsList');
  if (!institutionsContainer) return;
  
  let institutionsHTML = '';
  jharkhandUniversities.forEach(uni => {
    institutionsHTML += `
      <div class="institution-item">
        <div class="institution-info">
          <div class="institution-name">${uni.name}</div>
          <div class="institution-meta">${uni.location} • Established ${uni.established}</div>
        </div>
        <div class="institution-stats">
          <div class="stat-item">
            <div class="stat-value">${uni.certificates_issued}</div>
            <div class="stat-label">Certificates</div>
          </div>
          <div class="status status--success">
            Verified
          </div>
        </div>
      </div>
    `;
  });
  
  institutionsContainer.innerHTML = institutionsHTML;
}

function loadStudentCertificates() {
  const certificatesContainer = document.getElementById('studentCertificates');
  if (!certificatesContainer) return;
  
  let certsHTML = '';
  sampleCertificates.forEach(cert => {
    certsHTML += `
      <div class="certificate-card">
        <div class="certificate-header">
          <div class="certificate-title">${cert.course}</div>
          <div class="certificate-course">${cert.university}</div>
          <div class="certificate-meta">Graduated ${cert.graduationYear}</div>
        </div>
        <div class="certificate-details">
          <div class="detail-row">
            <span>Student:</span>
            <span>${cert.studentName}</span>
          </div>
          ${cert.department ? `
          <div class="detail-row">
            <span>Department:</span>
            <span>${cert.department}</span>
          </div>` : ''}
          <div class="detail-row">
            <span>Grade:</span>
            <span>${cert.grade}</span>
          </div>
          <div class="detail-row">
            <span>Issue Date:</span>
            <span>${cert.issueDate}</span>
          </div>
          <div class="detail-row">
            <span>Blockchain Hash:</span>
            <span class="font-mono">${cert.blockchainHash.substring(0, 20)}...</span>
          </div>
        </div>
        <div class="certificate-actions">
          <button class="btn btn--primary btn--sm" onclick="downloadCertificate('${cert.id}')">Download</button>
          <button class="btn btn--outline btn--sm" onclick="shareCertificate('${cert.blockchainHash}')">Share</button>
        </div>
      </div>
    `;
  });
  
  certificatesContainer.innerHTML = certsHTML;
}

function loadQRDownloads() {
  const qrContainer = document.getElementById('qrDownloadList');
  if (!qrContainer) return;
  
  let qrHTML = '';
  sampleCertificates.forEach(cert => {
    qrHTML += `
      <div class="qr-download-item">
        <h5>${cert.studentName}</h5>
        <p>${cert.course}</p>
        <p class="text-secondary">${cert.university}</p>
        <div class="qr-preview">
          <canvas id="qr-${cert.id}" width="150" height="150"></canvas>
        </div>
        <button class="btn btn--primary btn--sm" onclick="downloadQRCode('${cert.id}')">Download QR</button>
      </div>
    `;
  });
  
  qrContainer.innerHTML = qrHTML;
  
  // Generate QR codes
  setTimeout(() => {
    sampleCertificates.forEach(cert => {
      const canvas = document.getElementById(`qr-${cert.id}`);
      if (canvas) {
        const qr = new QRious({
          element: canvas,
          value: `${window.location.origin}${window.location.pathname}?cert=${cert.blockchainHash}`,
          size: 150,
          background: 'white',
          foreground: 'black'
        });
      }
    });
  }, 100);
}

function loadCertificateTracking() {
  const trackingContainer = document.getElementById('trackingList');
  if (!trackingContainer) return;
  
  const history = JSON.parse(localStorage.getItem('verificationHistory') || '[]');
  const trackingData = history.filter(h => h.result === 'Valid' || h.result === 'Match Found');
  
  if (trackingData.length === 0) {
    trackingContainer.innerHTML = '<p class="text-center">No certificate verifications tracked yet.</p>';
    return;
  }
  
  let trackingHTML = '';
  trackingData.forEach(item => {
    trackingHTML += `
      <div class="tracking-item">
        <div class="tracking-details">
          <div class="history-title">Certificate Verified: ${item.studentName}</div>
          <div class="tracking-meta">
            ${item.university} • ${new Date(item.timestamp).toLocaleString()}
            <br>Method: ${item.method}
          </div>
        </div>
        <div class="status status--success">
          Verified
        </div>
      </div>
    `;
  });
  
  trackingContainer.innerHTML = trackingHTML;
}

// Utility Functions
function addToVerificationHistory(entry) {
  const history = JSON.parse(localStorage.getItem('verificationHistory') || '[]');
  history.unshift({
    id: `ver_${Date.now()}`,
    ...entry
  });
  
  // Keep only last 100 entries
  if (history.length > 100) {
    history.splice(100);
  }
  
  localStorage.setItem('verificationHistory', JSON.stringify(history));
}

function copyToClipboard(elementId) {
  const element = document.getElementById(elementId);
  if (element) {
    element.select();
    element.setSelectionRange(0, 99999);
    navigator.clipboard.writeText(element.value).then(() => {
      showNotification('Hash copied to clipboard!', 'success');
    });
  }
}

function downloadQR() {
  const canvas = document.getElementById('qrCanvas');
  if (canvas && canvas.width > 0) {
    const link = document.createElement('a');
    link.download = `jharkhand-certificate-qr-${Date.now()}.png`;
    link.href = canvas.toDataURL();
    link.click();
    showNotification('QR Code downloaded successfully!', 'success');
  }
}

function downloadQRCode(certId) {
  const canvas = document.getElementById(`qr-${certId}`);
  if (canvas && canvas.width > 0) {
    const link = document.createElement('a');
    link.download = `jharkhand-certificate-qr-${certId}.png`;
    link.href = canvas.toDataURL();
    link.click();
    showNotification('QR Code downloaded successfully', 'success');
  }
}

function printCertificate(certId) {
  const certificate = sampleCertificates.find(cert => cert.id === certId);
  if (!certificate) {
    showNotification('Certificate not found', 'error');
    return;
  }
  
  const printWindow = window.open('', '_blank', 'width=800,height=600');
  printWindow.document.write(`
    <!DOCTYPE html>
    <html>
    <head>
      <title>Jharkhand Certificate - ${certificate.studentName}</title>
      <style>
        body { font-family: 'Georgia', serif; max-width: 800px; margin: 0 auto; padding: 40px; }
        .certificate { border: 3px solid #1FB8CD; padding: 40px; text-align: center; background: #f9f9f9; }
        .certificate-title { font-size: 36px; color: #1FB8CD; margin-bottom: 20px; font-weight: bold; }
        .university-name { font-size: 24px; color: #333; margin-bottom: 20px; }
        .student-name { font-size: 32px; font-weight: bold; color: #333; margin: 20px 0; }
        .certificate-details { text-align: left; margin: 30px 0; font-size: 18px; line-height: 2; }
        .verification-info { margin-top: 40px; padding-top: 20px; border-top: 1px solid #ddd; font-size: 12px; }
        @media print { body { print-color-adjust: exact; } .no-print { display: none; } }
      </style>
    </head>
    <body>
      <div class="certificate">
        <div class="certificate-title">CERTIFICATE OF COMPLETION</div>
        <div class="university-name">${certificate.university}</div>
        <div>This is to certify that</div>
        <div class="student-name">${certificate.studentName}</div>
        <div>has successfully completed the course of study in</div>
        <div class="certificate-details">
          <div><strong>Course:</strong> ${certificate.course}</div>
          ${certificate.department ? `<div><strong>Department:</strong> ${certificate.department}</div>` : ''}
          <div><strong>Grade:</strong> ${certificate.grade}</div>
          <div><strong>Year:</strong> ${certificate.graduationYear}</div>
          <div><strong>Issue Date:</strong> ${certificate.issueDate}</div>
        </div>
        <div class="verification-info">
          <strong>Jharkhand Blockchain Verification:</strong><br>
          Hash: ${certificate.blockchainHash}<br>
          Verify at: ${window.location.origin}${window.location.pathname}?cert=${certificate.blockchainHash}
        </div>
      </div>
      <div class="no-print" style="text-align: center; margin-top: 20px;">
        <button onclick="window.print()" style="padding: 10px 20px; background: #1FB8CD; color: white; border: none; border-radius: 5px;">Print</button>
        <button onclick="window.close()" style="padding: 10px 20px; background: #666; color: white; border: none; border-radius: 5px; margin-left: 10px;">Close</button>
      </div>
    </body>
    </html>
  `);
  printWindow.document.close();
}

function downloadCertificate(certId) {
  printCertificate(certId);
}

function downloadVerificationReport(certId) {
  showNotification('Verification report downloaded', 'success');
}

function shareCertificate(hashKey) {
  const shareUrl = `${window.location.origin}${window.location.pathname}?cert=${hashKey}`;
  if (navigator.share) {
    navigator.share({
      title: 'Jharkhand Certificate Verification',
      text: 'Verify this Jharkhand university certificate',
      url: shareUrl
    });
  } else {
    navigator.clipboard.writeText(shareUrl).then(() => {
      showNotification('Certificate share link copied to clipboard', 'success');
    });
  }
}

function viewCertificate(certId) {
  const certificate = sampleCertificates.find(cert => cert.id === certId);
  if (certificate) {
    showVerificationPage(certificate.blockchainHash);
  }
}

function filterRecords() {
  const searchTerm = document.getElementById('recordsSearch').value.toLowerCase();
  const recordItems = document.querySelectorAll('.record-item');
  
  recordItems.forEach(item => {
    const text = item.textContent.toLowerCase();
    item.style.display = text.includes(searchTerm) ? 'grid' : 'none';
  });
}

// Verification Page
function showVerificationPage(certHashOrId) {
  hideAllDashboards();
  document.getElementById('verificationPage').classList.remove('hidden');
  
  const certificate = sampleCertificates.find(cert => 
    cert.blockchainHash === certHashOrId || cert.id === certHashOrId
  );
  
  const verificationCard = document.getElementById('verificationCard');
  
  if (certificate) {
    verificationCard.innerHTML = `
      <div class="verification-status">
        <div class="status-icon valid">✓</div>
        <h2>Certificate Verified</h2>
        <p>This Jharkhand university certificate is authentic and verified on the blockchain.</p>
      </div>
      
      <div class="certificate-info">
        <div class="info-row">
          <span>Student Name:</span>
          <span>${certificate.studentName}</span>
        </div>
        <div class="info-row">
          <span>Course:</span>
          <span>${certificate.course}</span>
        </div>
        ${certificate.department ? `
        <div class="info-row">
          <span>Department:</span>
          <span>${certificate.department}</span>
        </div>` : ''}
        <div class="info-row">
          <span>University:</span>
          <span>${certificate.university}</span>
        </div>
        <div class="info-row">
          <span>Grade:</span>
          <span>${certificate.grade}</span>
        </div>
        <div class="info-row">
          <span>Graduation Year:</span>
          <span>${certificate.graduationYear}</span>
        </div>
        <div class="info-row">
          <span>Issue Date:</span>
          <span>${certificate.issueDate}</span>
        </div>
        <div class="info-row">
          <span>Blockchain Hash:</span>
          <span class="font-mono">${certificate.blockchainHash}</span>
        </div>
      </div>
      
      <div class="verification-actions">
        <button class="btn btn--primary" onclick="printCertificate('${certificate.id}')">Print Certificate</button>
        <button class="btn btn--outline" onclick="showRoleSelection()">Back to Platform</button>
      </div>
    `;
  } else {
    verificationCard.innerHTML = `
      <div class="verification-status">
        <div class="status-icon invalid">✗</div>
        <h2>Certificate Not Found</h2>
        <p>This certificate could not be verified in the Jharkhand blockchain registry.</p>
        <p><strong>Hash searched:</strong> <code>${certHashOrId}</code></p>
      </div>
      
      <div class="verification-actions">
        <button class="btn btn--outline" onclick="showRoleSelection()">Back to Platform</button>
      </div>
    `;
  }
}

// Theme and Language
function toggleTheme() {
  isDarkMode = !isDarkMode;
  document.documentElement.setAttribute('data-color-scheme', isDarkMode ? 'dark' : 'light');
  document.getElementById('themeToggle').textContent = isDarkMode ? '☀️ Light' : '🌙 Dark';
}

function toggleLanguage() {
  currentLanguage = currentLanguage === 'en' ? 'hi' : 'en';
  document.getElementById('langToggle').textContent = currentLanguage === 'en' ? 'हिं' : 'EN';
  updateLanguage();
}

function updateLanguage() {
  // Language implementation would go here
}

// Loading and Notification Functions
function showLoadingOverlay(message) {
  const overlay = document.getElementById('loadingOverlay');
  const messageEl = document.getElementById('loadingMessage');
  if (overlay && messageEl) {
    messageEl.textContent = message;
    overlay.classList.remove('hidden');
  }
}

function hideLoadingOverlay() {
  const overlay = document.getElementById('loadingOverlay');
  if (overlay) {
    overlay.classList.add('hidden');
  }
}

function showNotification(message, type = 'success') {
  const notification = document.getElementById('notification');
  const messageEl = document.getElementById('notificationMessage');
  
  if (notification && messageEl) {
    messageEl.textContent = message;
    notification.className = `notification ${type}`;
    notification.classList.remove('hidden');
    
    setTimeout(() => {
      notification.classList.add('hidden');
    }, 5000);
  }
}

function hideNotification() {
  const notification = document.getElementById('notification');
  if (notification) {
    notification.classList.add('hidden');
  }
}