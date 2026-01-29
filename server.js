const http = require('http');
const url = require('url');

const PORT = 3000;

const loginHTML = `
<!DOCTYPE html>
<html>
<head>
    <title>Login</title>
    <style>
        body { font-family: Arial; display: flex; justify-content: center; align-items: center; height: 100vh; margin: 0; background: #f5f5f5; }
        .container { background: white; padding: 40px; border-radius: 8px; box-shadow: 0 2px 10px rgba(0,0,0,0.1); width: 300px; }
        h1 { text-align: center; color: #333; }
        label { display: block; margin-top: 15px; font-weight: bold; }
        input { width: 100%; padding: 10px; margin-top: 5px; border: 1px solid #ddd; border-radius: 4px; box-sizing: border-box; }
        button { width: 100%; padding: 10px; margin-top: 20px; background: #007bff; color: white; border: none; border-radius: 4px; cursor: pointer; font-size: 16px; }
        button:hover { background: #0056b3; }
        .error { color: red; margin-top: 10px; padding: 10px; background: #ffe6e6; border-radius: 4px; display: none; }
        #error-message { display: none; }
        a { display: block; text-align: center; margin-top: 15px; color: #007bff; text-decoration: none; }
    </style>
</head>
<body>
    <div class="container">
        <h1>Login</h1>
        <form id="loginForm" autocomplete="off">
            <label>
                Email
                <input autocomplete="off" type="email" name="username" required aria-label="email" />
            </label>
            <label>
                Password
                <input autocomplete="new-password" type="password" name="password" required aria-label="password" />
            </label>
            <label>
                <input type="checkbox" name="rememberMe" />
                Remember me
            </label>
            <button type="submit" id="submitBtn" disabled style="visibility:hidden;">Sign in</button>
        </form>
        <div id="error-message" data-testid="error-message"></div>
        <a href="/forgot-password">Forgot password?</a>
    </div>

    <script>
        const submitBtn = document.getElementById('submitBtn');
        const usernameInput = document.querySelector('input[name="username"]');
        const passwordInput = document.querySelector('input[name="password"]');

        function updateButtonState() {
            const username = usernameInput.value.trim();
            const password = passwordInput.value.trim();
            submitBtn.disabled = !(username && password);
        }

        // Garantir estado inicial limpo (evita valores preservados entre navegações)
        const form = document.getElementById('loginForm');
        try {
            form.reset();
        } catch (e) {
            usernameInput.value = '';
            passwordInput.value = '';
        }
        submitBtn.disabled = true;

        usernameInput.addEventListener('input', updateButtonState);
        passwordInput.addEventListener('input', updateButtonState);

        // Chamadas adicionais para mitigar autofill que pode ocorrer após load
        updateButtonState();
        setTimeout(updateButtonState, 50);
        setTimeout(updateButtonState, 250);

        // Mostrar o botão apenas depois de garantirmos o estado inicial
        setTimeout(() => {
            submitBtn.style.visibility = 'visible';
            updateButtonState();
        }, 300);

        document.getElementById('loginForm').addEventListener('submit', async (e) => {
            e.preventDefault();
            const username = usernameInput.value;
            const password = passwordInput.value;
            
            // Mock validation
            if (username === 'user@example.com' && password === 'password123') {
                window.location.href = '/dashboard';
            } else {
                const errorMsg = document.getElementById('error-message');
                errorMsg.textContent = 'Invalid credentials';
                errorMsg.style.display = 'block';
            }
        });
    </script>
</body>
</html>
`;

const dashboardHTML = `
<!DOCTYPE html>
<html>
<head>
    <title>Dashboard</title>
    <style>
        body { font-family: Arial; padding: 40px; background: #f5f5f5; }
        .container { background: white; padding: 40px; border-radius: 8px; box-shadow: 0 2px 10px rgba(0,0,0,0.1); }
        h1 { color: #333; }
        button { padding: 10px 20px; background: #dc3545; color: white; border: none; border-radius: 4px; cursor: pointer; }
        button:hover { background: #c82333; }
    </style>
</head>
<body>
    <div class="container">
        <h1>Welcome to Dashboard</h1>
        <p>Você está logado!</p>
        <button onclick="logout()">Logout</button>
    </div>

    <script>
        function logout() {
            window.location.href = '/login';
        }
    </script>
</body>
</html>
`;

const forgotPasswordHTML = `
<!DOCTYPE html>
<html>
<head>
    <title>Forgot Password</title>
    <style>
        body { font-family: Arial; display: flex; justify-content: center; align-items: center; height: 100vh; margin: 0; background: #f5f5f5; }
        .container { background: white; padding: 40px; border-radius: 8px; box-shadow: 0 2px 10px rgba(0,0,0,0.1); width: 300px; }
        h1 { text-align: center; color: #333; }
        label { display: block; margin-top: 15px; font-weight: bold; }
        input { width: 100%; padding: 10px; margin-top: 5px; border: 1px solid #ddd; border-radius: 4px; box-sizing: border-box; }
        button { width: 100%; padding: 10px; margin-top: 20px; background: #007bff; color: white; border: none; border-radius: 4px; cursor: pointer; }
        button:hover { background: #0056b3; }
        .message { margin-top: 10px; padding: 10px; border-radius: 4px; display: none; }
        .success { background: #d4edda; color: #155724; }
        .error { background: #f8d7da; color: #721c24; }
        a { display: block; text-align: center; margin-top: 15px; color: #007bff; text-decoration: none; }
    </style>
</head>
<body>
    <div class="container">
        <h1>Forgot Password</h1>
        <form id="resetForm">
            <label>
                Email
                <input type="email" name="email" required aria-label="email" />
            </label>
            <button type="submit">Send Reset Link</button>
        </form>
        <div id="success-message" data-testid="success-message" class="message success" style="display:none;">Check your email for reset instructions</div>
        <div id="error-message" data-testid="error-message" class="message error" style="display:none;"></div>
        <a href="/login">Back to Login</a>
    </div>

    <script>
        document.getElementById('resetForm').addEventListener('submit', (e) => {
            e.preventDefault();
            const email = document.querySelector('input[name="email"]').value;
            
            if (email === 'user@example.com') {
                document.getElementById('success-message').style.display = 'block';
                document.getElementById('error-message').style.display = 'none';
            } else {
                const errorMsg = document.getElementById('error-message');
                errorMsg.textContent = 'Email not found';
                errorMsg.style.display = 'block';
                document.getElementById('success-message').style.display = 'none';
            }
        });
    </script>
</body>
</html>
`;

const server = http.createServer((req, res) => {
    const parsedUrl = url.parse(req.url, true);
    const pathname = parsedUrl.pathname;

    res.setHeader('Content-Type', 'text/html; charset=utf-8');

    if (pathname === '/login' || pathname === '/') {
        res.writeHead(200);
        res.end(loginHTML);
    } else if (pathname === '/dashboard') {
        res.writeHead(200);
        res.end(dashboardHTML);
    } else if (pathname === '/forgot-password') {
        res.writeHead(200);
        res.end(forgotPasswordHTML);
    } else {
        res.writeHead(404);
        res.end('Not Found');
    }
});

server.listen(PORT, () => {
    console.log(`✅ Server running at http://localhost:${PORT}`);
    console.log(`📄 Pages: /login (default), /dashboard, /forgot-password`);
});
