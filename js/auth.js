//Comprobación del usuario según la sesión y su rol

function actualUser(){
    const id = localStorage.getItem(KEY_SESSION);
    if(!id)return null;
    return getUsers().find(u=> u._id === id) || null;
}

function loggeo (user,pwd){
    const u = getUsers().find(x => x.user === user.trim());
    if(!u || u.pwd !== pwd) return null;
    localStorage.setItem(KEY_SESSION, u._id);
    return u;
}

function registreo (data){
    const users = getUsers();
    if(users.some(x => x.user === data.user)){
        return { error: 'Que poco original eres meu...'};
    }
    const nuevoUser = {
        _id:newID('u'),
        user: data.user.trim(),
        pwd: data.pwd,
        email: data.email,
        name: data.name,
        rol: 'user',
    };
    users.push(nuevoUser);
    saveUsers(users);
    return {ok: true, user: nuevoUser};
}

function adeus(){
    localStorage.removeItem(KEY_SESSION);
    window.location.href = 'login.html';
}

function autorizacion(){
    const u = actualUser();
    if(!u)window.location.href = 'login.html';
    return u;
}

function eresAdmin(u){
    return (u?.rol ?? 'user') === 'admin';
}

function eresPropietario(card, user){
    return card.owner === user._id;
}

function puedesVerTarjeta(card, user){
    if(eresAdmin(user))return true;
    return eresPropietario(card, user) || card.members.includes(user._id);
}

function puedesGestionarTarjeta(card, user){
    if(eresAdmin(user)) return true;
    return eresPropietario(card, user);
}

function puedesVerProyecto(project, user){
    if(!project) return false;
    if(eresAdmin(user)) return true;
    return project.owner === user._id || project.members.includes(user._id); 
}

function puedesGestionarProyecto(project, user){
    if(!project) return false;
    return eresAdmin(user) || project.owner === user._id;
}

function puedesTrabajarTarjeta(card, user){
    if(eresAdmin(user))return true;
    return eresPropietario(card, user) || card.members.includes(user._id);
}

