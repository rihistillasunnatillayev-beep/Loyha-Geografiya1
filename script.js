// User registration and authentication system
let currentUser = null;
let registeredUsers = JSON.parse(localStorage.getItem('registeredUsers')) || [];
let feedbackData = JSON.parse(localStorage.getItem('feedbackData')) || [];
let currentRating = 0;

// Mobile menu functionality
const mobileMenuBtn = document.getElementById('mobile-menu-btn');
const mobileMenu = document.getElementById('mobile-menu');

if (mobileMenuBtn) {
    mobileMenuBtn.addEventListener('click', toggleMobileMenu);
}

// Login buttons
const loginBtn = document.getElementById('user-login-btn');
const loginBtnMobile = document.getElementById('user-login-btn-mobile');
const logoutBtn = document.getElementById('user-logout-btn');
const logoutBtnMobile = document.getElementById('user-logout-btn-mobile');

if (loginBtn) {
    loginBtn.addEventListener('click', showRegistrationForm);
}
if (loginBtnMobile) {
    loginBtnMobile.addEventListener('click', showRegistrationForm);
}
if (logoutBtn) {
    logoutBtn.addEventListener('click', logoutUser);
}
if (logoutBtnMobile) {
    logoutBtnMobile.addEventListener('click', logoutUser);
}

function toggleMobileMenu() {
    mobileMenu.classList.toggle('hidden');
}

// Registration functions
function showRegistrationForm() {
    const modal = document.getElementById('registration-modal');
    modal.classList.remove('hidden');
    modal.classList.add('flex');
}

function closeRegistrationForm() {
    const modal = document.getElementById('registration-modal');
    modal.classList.add('hidden');
    modal.classList.remove('flex');
}

function handleRegistration(event) {
    event.preventDefault();
    
    const firstName = document.getElementById('firstName').value;
    const lastName = document.getElementById('lastName').value;
    const phoneNumber = document.getElementById('phoneNumber').value;
    
    // Create user object
    const user = {
        id: Date.now(),
        firstName: firstName,
        lastName: lastName,
        phoneNumber: phoneNumber,
        registrationDate: new Date().toISOString()
    };
    
    // Save user to localStorage
    registeredUsers.push(user);
    localStorage.setItem('registeredUsers', JSON.stringify(registeredUsers));
    
    // Set current user
    currentUser = user;
    localStorage.setItem('currentUser', JSON.stringify(currentUser));
    
    // Show success message
    const successDiv = document.getElementById('registration-success');
    successDiv.classList.remove('hidden');
    
    // Update UI
    updateLoginButton();
    unlockContent();
    
    // Close modal after 2 seconds
    setTimeout(() => {
        closeRegistrationForm();
        successDiv.classList.add('hidden');
        document.getElementById('registration-form').reset();
    }, 2000);
}

function logoutUser() {
    if (confirm('Tizimdan chiqishni xohlaysizmi?')) {
        currentUser = null;
        localStorage.removeItem('currentUser');
        
        // Update UI
        updateLoginButton();
        
        // Show registration overlay for protected content
        const overlay = document.getElementById('chart-overlay');
        if (overlay) {
            overlay.style.display = 'flex';
        }
        
        console.log('User logged out');
    }
}

function updateLoginButton() {
    const loginBtn = document.getElementById('user-login-btn');
    const loginBtnMobile = document.getElementById('user-login-btn-mobile');
    const logoutBtn = document.getElementById('user-logout-btn');
    const logoutBtnMobile = document.getElementById('user-logout-btn-mobile');
    
    if (currentUser) {
        // Show logout buttons, hide login buttons
        if (loginBtn) {
            loginBtn.classList.add('hidden');
        }
        if (loginBtnMobile) {
            loginBtnMobile.classList.add('hidden');
        }
        if (logoutBtn) {
            logoutBtn.classList.remove('hidden');
        }
        if (logoutBtnMobile) {
            logoutBtnMobile.classList.remove('hidden');
        }
    } else {
        // Show login buttons, hide logout buttons
        if (loginBtn) {
            loginBtn.classList.remove('hidden');
            loginBtn.innerHTML = `<i class="fas fa-user mr-2"></i>Kirish`;
            loginBtn.classList.remove('bg-blue-600', 'hover:bg-blue-700');
            loginBtn.classList.add('bg-green-600', 'hover:bg-green-700');
        }
        if (loginBtnMobile) {
            loginBtnMobile.classList.remove('hidden');
            loginBtnMobile.innerHTML = `<i class="fas fa-user"></i>`;
            loginBtnMobile.classList.remove('bg-blue-600', 'hover:bg-blue-700');
            loginBtnMobile.classList.add('bg-green-600', 'hover:bg-green-700');
        }
        if (logoutBtn) {
            logoutBtn.classList.add('hidden');
        }
        if (logoutBtnMobile) {
            logoutBtnMobile.classList.add('hidden');
        }
    }
}

function unlockContent() {
    const overlay = document.getElementById('chart-overlay');
    if (overlay && currentUser) {
        overlay.style.display = 'none';
    }
}

// Check if user is already logged in
function checkUserStatus() {
    const savedUser = localStorage.getItem('currentUser');
    if (savedUser) {
        currentUser = JSON.parse(savedUser);
        updateLoginButton();
        unlockContent();
    }
}

// Feedback system functions
function setRating(rating) {
    currentRating = rating;
    document.getElementById('feedback-rating').value = rating;
    
    // Update star display
    const stars = document.querySelectorAll('.rating-btn');
    stars.forEach((star, index) => {
        if (index < rating) {
            star.classList.remove('text-gray-400');
            star.classList.add('text-yellow-500');
        } else {
            star.classList.remove('text-yellow-500');
            star.classList.add('text-gray-400');
        }
    });
}

function submitFeedback(event) {
    event.preventDefault();
    
    if (!currentUser) {
        alert('Fikr qoldirish uchun avval ro\'yxatdan o\'ting!');
        showRegistrationForm();
        return;
    }
    
    const feedbackType = document.getElementById('feedback-type').value;
    const feedbackText = document.getElementById('feedback-text').value;
    const rating = currentRating;
    
    if (rating === 0) {
        alert('Iltimos, baholang!');
        return;
    }
    
    // Create feedback object
    const feedback = {
        id: Date.now(),
        userId: currentUser.id,
        userName: `${currentUser.firstName} ${currentUser.lastName}`,
        type: feedbackType,
        text: feedbackText,
        rating: rating,
        timestamp: new Date().toISOString(),
        likes: 0
    };
    
    // Save feedback
    feedbackData.push(feedback);
    localStorage.setItem('feedbackData', JSON.stringify(feedbackData));
    
    // Send to Telegram (if implemented)
    sendToTelegram(feedback);
    
    // Show success message
    const successDiv = document.getElementById('feedback-success');
    successDiv.classList.remove('hidden');
    
    // Reset form
    document.getElementById('feedback-form').reset();
    currentRating = 0;
    document.querySelectorAll('.rating-btn').forEach(star => {
        star.classList.remove('text-yellow-500');
        star.classList.add('text-gray-400');
    });
    
    // Update feedback display
    displayFeedback();
    
    // Hide success message after 3 seconds
    setTimeout(() => {
        successDiv.classList.add('hidden');
    }, 3000);
}

function displayFeedback(filter = 'all') {
    const feedbackList = document.getElementById('feedback-list');
    const noFeedback = document.getElementById('no-feedback');
    
    let filteredFeedback = feedbackData;
    if (filter !== 'all') {
        filteredFeedback = feedbackData.filter(f => f.type === filter);
    }
    
    // Sort by timestamp (newest first)
    filteredFeedback.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
    
    if (filteredFeedback.length === 0) {
        feedbackList.innerHTML = '';
        noFeedback.style.display = 'block';
        return;
    }
    
    noFeedback.style.display = 'none';
    
    feedbackList.innerHTML = filteredFeedback.map(feedback => {
        const typeLabels = {
            'suggestion': 'Taklif',
            'concern': 'Xavotir',
            'solution': 'Yechim',
            'experience': 'Tajriba'
        };
        
        const typeColors = {
            'suggestion': 'bg-blue-100 text-blue-800',
            'concern': 'bg-red-100 text-red-800',
            'solution': 'bg-green-100 text-green-800',
            'experience': 'bg-purple-100 text-purple-800'
        };
        
        const date = new Date(feedback.timestamp);
        const formattedDate = `${date.getDate()}.${date.getMonth() + 1}.${date.getFullYear()} ${date.getHours()}:${date.getMinutes().toString().padStart(2, '0')}`;
        
        return `
            <div class="bg-white rounded-lg p-4 shadow-sm border border-gray-200">
                <div class="flex justify-between items-start mb-2">
                    <div class="flex items-center space-x-2">
                        <span class="font-semibold text-gray-800">${feedback.userName}</span>
                        <span class="px-2 py-1 rounded-full text-xs font-medium ${typeColors[feedback.type]}">
                            ${typeLabels[feedback.type]}
                        </span>
                    </div>
                    <div class="flex items-center space-x-2">
                        <div class="text-yellow-500">
                            ${'⭐'.repeat(feedback.rating)}
                        </div>
                        <span class="text-xs text-gray-500">${formattedDate}</span>
                    </div>
                </div>
                <p class="text-gray-700 mb-3">${feedback.text}</p>
                <div class="flex justify-between items-center">
                    <button onclick="likeFeedbackFromDatabase(${feedback.id})" class="flex items-center space-x-1 text-gray-500 hover:text-red-500 transition">
                        <i class="fas fa-heart"></i>
                        <span class="text-sm">${feedback.likes}</span>
                    </button>
                    <button onclick="reportFeedback(${feedback.id})" class="text-gray-400 hover:text-gray-600 transition">
                        <i class="fas fa-flag text-sm"></i>
                    </button>
                </div>
            </div>
        `;
    }).join('');
}

function filterFeedback(type) {
    // Update button styles
    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.classList.remove('bg-blue-600', 'text-white');
        btn.classList.add('bg-gray-300', 'text-gray-700');
    });
    
    event.target.classList.remove('bg-gray-300', 'text-gray-700');
    event.target.classList.add('bg-blue-600', 'text-white');
    
    displayFeedback(type);
}

function likeFeedback(feedbackId) {
    const feedback = feedbackData.find(f => f.id === feedbackId);
    if (feedback) {
        feedback.likes++;
        localStorage.setItem('feedbackData', JSON.stringify(feedbackData));
        displayFeedback();
    }
}

function reportFeedback(feedbackId) {
    if (confirm('Ushbu fikrni shikoyat qilmoqchimisiz?')) {
        // In a real implementation, this would send a report to admin
        alert('Shikoyat yuborildi. Rahmat!');
    }
}

function sendToTelegram(feedback) {
    // Send feedback to backend database and Telegram
    fetch('http://localhost:5000/send-feedback', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({
            userName: feedback.userName,
            phoneNumber: currentUser ? currentUser.phoneNumber : 'Noma\'lum',
            type: feedback.type,
            text: feedback.text,
            rating: feedback.rating,
            timestamp: feedback.timestamp
        })
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            console.log('✅ Feedback saved to database and sent to Telegram');
            console.log('📝 Feedback ID:', data.feedback_id);
        } else {
            console.error('❌ Failed to save feedback:', data.message);
        }
    })
    .catch(error => {
        console.error('❌ Error sending feedback:', error);
        // Fallback: save to localStorage
        feedbackData.push(feedback);
        localStorage.setItem('feedbackData', JSON.stringify(feedbackData));
        console.log('💾 Fallback - saved to localStorage');
    });
}

function loadFeedbackFromDatabase() {
    // Load feedback from database instead of localStorage
    fetch('http://localhost:5000/get-feedback?limit=100')
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            feedbackData = data.feedback;
            displayFeedback();
        } else {
            console.error('Failed to load feedback from database:', data.message);
            // Fallback to localStorage
            displayFeedback();
        }
    })
    .catch(error => {
        console.error('Error loading feedback from database:', error);
        // Fallback to localStorage
        displayFeedback();
    });
}

function likeFeedbackFromDatabase(feedbackId) {
    // Send like to database
    fetch('http://localhost:5000/like-feedback', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({
            feedback_id: feedbackId
        })
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            console.log('✅ Feedback liked in database');
            // Update local display
            const feedback = feedbackData.find(f => f.id === feedbackId);
            if (feedback) {
                feedback.likes++;
                displayFeedback();
            }
        } else {
            console.error('Failed to like feedback:', data.message);
        }
    })
    .catch(error => {
        console.error('Error liking feedback:', error);
        // Fallback to localStorage
        likeFeedback(feedbackId);
    });
}

// Update the existing likeFeedback function
function likeFeedback(feedbackId) {
    const feedback = feedbackData.find(f => f.id === feedbackId);
    if (feedback) {
        feedback.likes++;
        localStorage.setItem('feedbackData', JSON.stringify(feedbackData));
        displayFeedback();
    }
}

// Smooth scrolling
function scrollToSection(sectionId) {
    const section = document.getElementById(sectionId);
    if (section) {
        section.scrollIntoView({ behavior: 'smooth' });
    }
}

// Initialize charts when page loads
document.addEventListener('DOMContentLoaded', function() {
    checkUserStatus();
    initializeEconomicChart();
    initializeEmissionsChart();
    animateCounters();
    
    // Try to load feedback from database first, fallback to localStorage
    loadFeedbackFromDatabase();
});

// Economic Impact Chart
function initializeEconomicChart() {
    const ctx = document.getElementById('economicChart');
    if (!ctx) return;
    
    new Chart(ctx.getContext('2d'), {
        type: 'line',
        data: {
            labels: ['2020', '2021', '2022', '2023', '2024', '2025 (prognoz)'],
            datasets: [{
                label: 'Global iqtisodiy yo\'qotish (trillion $)',
                data: [1.8, 2.1, 2.4, 2.6, 2.8, 3.2],
                borderColor: 'rgb(239, 68, 68)',
                backgroundColor: 'rgba(239, 68, 68, 0.1)',
                tension: 0.4,
                fill: true
            }, {
                label: 'Rivojlanayotgan mamlakatlar yo\'qotishi (trillion $)',
                data: [0.8, 0.9, 1.1, 1.2, 1.3, 1.5],
                borderColor: 'rgb(59, 130, 246)',
                backgroundColor: 'rgba(59, 130, 246, 0.1)',
                tension: 0.4,
                fill: true
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'top',
                },
                title: {
                    display: false
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        callback: function(value) {
                            return '$' + value + 'T';
                        }
                    }
                }
            }
        }
    });
}

// Emissions Sources Chart
function initializeEmissionsChart() {
    const ctx = document.getElementById('emissionsChart');
    if (!ctx) return;
    
    new Chart(ctx.getContext('2d'), {
        type: 'doughnut',
        data: {
            labels: ['Energetika', 'Transport', 'Sanoat', 'Qishloq xo\'jaligi', 'Binolar', 'Boshqa'],
            datasets: [{
                data: [35, 24, 21, 10, 6, 4],
                backgroundColor: [
                    'rgba(239, 68, 68, 0.8)',
                    'rgba(59, 130, 246, 0.8)',
                    'rgba(34, 197, 94, 0.8)',
                    'rgba(251, 191, 36, 0.8)',
                    'rgba(168, 85, 247, 0.8)',
                    'rgba(107, 114, 128, 0.8)'
                ],
                borderColor: [
                    'rgb(239, 68, 68)',
                    'rgb(59, 130, 246)',
                    'rgb(34, 197, 94)',
                    'rgb(251, 191, 36)',
                    'rgb(168, 85, 247)',
                    'rgb(107, 114, 128)'
                ],
                borderWidth: 2
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'right',
                },
                title: {
                    display: false
                },
                tooltip: {
                    callbacks: {
                        label: function(context) {
                            return context.label + ': ' + context.parsed + '%';
                        }
                    }
                }
            }
        }
    });
}

// Animate counters
function animateCounters() {
    const counters = [
        { element: document.querySelector('.text-red-600'), target: 2.8, suffix: ' trillion', decimals: 1 },
        { element: document.querySelector('.text-blue-600'), target: 3.6, suffix: ' billion', decimals: 1 },
        { element: document.querySelector('.text-green-600'), target: 1.1, suffix: '°C', decimals: 1 },
        { element: document.querySelector('.text-purple-600'), target: 2050, suffix: '', decimals: 0 }
    ];

    counters.forEach(counter => {
        if (counter.element) {
            const text = counter.element.textContent;
            const numericValue = parseFloat(text.replace(/[^0-9.]/g, ''));
            const suffix = text.replace(/[0-9.]/g, '').trim();
            
            let current = 0;
            const increment = counter.target / 50;
            const timer = setInterval(() => {
                current += increment;
                if (current >= counter.target) {
                    current = counter.target;
                    clearInterval(timer);
                }
                counter.element.textContent = current.toFixed(counter.decimals) + ' ' + suffix;
            }, 30);
        }
    });
}

// Personal Impact Calculator
function calculatePersonalImpact() {
    const country = document.getElementById('country').value;
    const income = parseFloat(document.getElementById('income').value) || 1000;
    const transport = document.getElementById('transport').value;
    const housing = document.getElementById('housing').value;

    // Calculate carbon footprint based on factors
    let baseFootprint = 4; // Base tons CO2 per year
    
    // Country multiplier
    const countryMultipliers = {
        'uzbekistan': 0.6,
        'usa': 2.5,
        'china': 1.8,
        'india': 0.8,
        'europe': 1.2
    };
    
    // Transport impact
    const transportImpact = {
        'public': 0.5,
        'car': 2.0,
        'bike': 0.1
    };
    
    // Housing impact
    const housingImpact = {
        'apartment': 0.8,
        'house': 1.5,
        'eco': 0.3
    };

    const totalFootprint = baseFootprint * 
                          countryMultipliers[country] * 
                          transportImpact[transport] * 
                          housingImpact[housing];

    // Calculate economic impact
    const economicImpact = (income * 0.15 * (totalFootprint / 4)).toFixed(2);
    
    // Calculate risk level
    let riskLevel = 'Past';
    let riskColor = 'green';
    if (totalFootprint > 8) {
        riskLevel = 'Yuqori';
        riskColor = 'red';
    } else if (totalFootprint > 5) {
        riskLevel = 'O\'rta';
        riskColor = 'yellow';
    }

    // Display results
    const resultDiv = document.getElementById('impact-result');
    const detailsDiv = document.getElementById('impact-details');
    
    detailsDiv.innerHTML = `
        <div class="space-y-3">
            <div class="flex justify-between">
                <span>Yillik CO2 izi:</span>
                <span class="font-semibold">${totalFootprint.toFixed(2)} tonna</span>
            </div>
            <div class="flex justify-between">
                <span>Iqtisodiy ta\'sir:</span>
                <span class="font-semibold">$${economicImpact}/yil</span>
            </div>
            <div class="flex justify-between">
                <span>Xavf darajasi:</span>
                <span class="font-semibold text-${riskColor}-600">${riskLevel}</span>
            </div>
            <div class="mt-4 p-3 bg-blue-50 rounded-lg">
                <p class="text-sm text-blue-800">
                    <strong>Tavsiya:</strong> ${getRecommendation(totalFootprint, transport, housing)}
                </p>
            </div>
        </div>
    `;
    
    resultDiv.classList.remove('hidden');
}

function getRecommendation(footprint, transport, housing) {
    if (footprint > 8) {
        return 'Jamoat transportidan ko\'proq foydalaning va energiya tejamkor texnologiyalarga o\'ting.';
    } else if (transport === 'car') {
        return 'Mumkin bo\'lganda jamoat transporti yoki velosipeddan foydalaning.';
    } else if (housing === 'house') {
        return 'Uyni izolyatsiyalash va quyosh panellarini o\'rnatishni ko\'rib chiqing.';
    } else {
        return 'Yaxshi ishlayapsiz! Qo\'shimcha ravishda o\'simliklarni ko\'paytiring va chiqindilarni qayta ishlashni davom ettiring.';
    }
}

// Calculate impact from hero button
function calculateImpact() {
    scrollToSection('kimlar-azob-olyapti');
    setTimeout(() => {
        const incomeInput = document.getElementById('income');
        if (incomeInput) {
            incomeInput.focus();
        }
    }, 500);
}

// Add scroll animations
const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
};

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.style.opacity = '1';
            entry.target.style.transform = 'translateY(0)';
        }
    });
}, observerOptions);

// Observe all cards
document.addEventListener('DOMContentLoaded', () => {
    const cards = document.querySelectorAll('.card-hover');
    cards.forEach(card => {
        card.style.opacity = '0';
        card.style.transform = 'translateY(20px)';
        card.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
        observer.observe(card);
    });
});

// Add parallax effect to hero section
window.addEventListener('scroll', () => {
    const scrolled = window.pageYOffset;
    const hero = document.querySelector('.gradient-bg');
    if (hero) {
        hero.style.transform = `translateY(${scrolled * 0.5}px)`;
    }
});

// Add smooth reveal animations for sections
const sections = document.querySelectorAll('section');
const sectionObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('animate-in');
        }
    });
}, { threshold: 0.1 });

sections.forEach(section => {
    sectionObserver.observe(section);
});

// Close modal when clicking outside
document.addEventListener('click', function(event) {
    const modal = document.getElementById('registration-modal');
    if (event.target === modal) {
        closeRegistrationForm();
    }
});

// Mobile menu close when clicking outside
document.addEventListener('click', function(event) {
    const menu = document.getElementById('mobile-menu');
    const menuBtn = document.getElementById('mobile-menu-btn');
    
    if (!menu.contains(event.target) && !menuBtn.contains(event.target)) {
        menu.classList.add('hidden');
    }
});
