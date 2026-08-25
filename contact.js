// Xử lý gửi form liên hệ và hiển thị lỗi cho người dùng
const contactForm = document.getElementById('contact-form');
const formStatus = document.getElementById('form-status');

// Đặt URL endpoint (ví dụ Formspree) để form gửi được tin nhắn.
const CONTACT_ENDPOINT = '';

if (!contactForm) {
    console.error('contact.js: missing element "#contact-form"; contact form handling is disabled.');
} else {
    contactForm.addEventListener('submit', onSubmit);
}

function showStatus(message, isError) {
    if (!formStatus) {
        console.error(`contact.js: missing element "#form-status"; status not shown: ${message}`);
        return;
    }
    formStatus.textContent = message;
    formStatus.classList.toggle('error', Boolean(isError));
    formStatus.classList.toggle('success', !isError);
}

function field(data, name) {
    const value = data.get(name);
    return typeof value === 'string' ? value.trim() : '';
}

function validate(data) {
    if (!field(data, 'name')) {
        return 'Please enter your full name.';
    }
    const email = field(data, 'email');
    if (!email) {
        return 'Please enter your email address.';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        return 'Please enter a valid email address.';
    }
    if (!field(data, 'message')) {
        return 'Please enter your message.';
    }
    return null;
}

async function onSubmit(event) {
    event.preventDefault();

    const data = new FormData(contactForm);
    const validationError = validate(data);
    if (validationError) {
        showStatus(validationError, true);
        return;
    }

    if (!CONTACT_ENDPOINT) {
        const message = 'Message could not be sent: no contact endpoint is configured.';
        console.error(`contact.js: ${message}`);
        showStatus(message, true);
        return;
    }

    const submitButton = contactForm.querySelector('input[type="submit"]');
    if (submitButton) {
        submitButton.disabled = true;
    }
    showStatus('Sending your message...', false);

    try {
        const response = await fetch(CONTACT_ENDPOINT, {
            method: 'POST',
            headers: { Accept: 'application/json' },
            body: data
        });

        if (!response.ok) {
            throw new Error(`Request failed with status ${response.status}`);
        }

        contactForm.reset();
        showStatus('Thanks! Your message has been sent.', false);
    } catch (error) {
        console.error('contact.js: failed to send contact message', error);
        showStatus('Sorry, your message could not be sent. Please try again later.', true);
    } finally {
        if (submitButton) {
            submitButton.disabled = false;
        }
    }
}
