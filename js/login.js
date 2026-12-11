await inicializar();

const loggeoForm = document.getElementById('login');
const loggeoErros = document.getElementById('loginErrores');

const registreoForm = document.getElementById('rexistro');
const registreoErros = document.getElementById('signupErrores');


registreoErros.style.display = 'none';
loggeoErros.style.display = 'none';

function loggeoErrores(mensaje){
    loggeoErros.textContent = mensaje;
    loggeoErros.style.display = 'block'
}

function registreoErrores(mensaje){
    registreoErros.textContent = mensaje;
    registreoErros.style.display = 'block';
}


loggeoForm.addEventListener('submit', function(e) {
    e.preventDefault();
    const user = document.getElementById('userNameLog').value;
    const pwd = document.getElementById('psswdLog').value;

    if(user === '' || pwd === ''){
        loggeoErrores('Como quieres loggearte enton');
        return;
    }

    const u = loggeo(user, pwd);

    if(!u){
        loggeoErrores("Mmm... Las credenciales no son correctas");
        return;
    }
    window.location.href = 'index.html';
});

// signup

registreoForm.addEventListener('submit', function(e){
    e.preventDefault();
    const data = {
        name: document.getElementById('nome').value,
        user: document.getElementById('userNameSign').value,
        pwd: document.getElementById('pwd').value,
        email: document.getElementById('email').value,
    };

    if(data.name === '' || data.user === '' || data.pwd=== '' || data.email === ''){
        registreoErrores("Todos los campos son obligatorios, figura");
        return;
    }

    if(data.pwd.length < 6){
        registreoErrores("Mételle máis caracteres ho");
        return;
    }

    if(!data.email.includes('@')){
        registreoErrores("¿No te has olvidado de algo?");
        return;
    }

    const result = registreo(data);

    if(result.error){
        registreoErrores(result.error);
        return;
    }

    loggeo(data.user, data.pwd);
    window.location.href = 'index.html';
})
