//Funciona como mi base de datos 

const KEY_SESSION='alltasks_session';
const KEY_USERS = 'alltasks_users';
const KEY_PROJECTS = 'alltasks_projects';
const KEY_CARDS = 'alltasks_cards';


async function inicializar(){
    if(localStorage.getItem(KEY_USERS) || localStorage.getItem(KEY_PROJECTS)) return;
    try{
        const res = await fetch('data/seed.json');
        if(!res.ok) throw new Error('HTTP ' + res.status);
        const seed = await res.json();
        save(KEY_USERS, seed.users || []);
        save(KEY_PROJECTS, seed.projects || []);
        save(KEY_CARDS, seed.cards || []);
    }catch(duendeSeed){
        console.warn('No se pudo cargar seed.json :( ', duendeSeed);
    }
}

/*
function semilla(){ //para realizar pruebas 
    if(getUsers().length > 0) return;
    saveUsers([
        {id: 'u1', user: 'admin', pwd: 'admin123', email: 'admin@alltasks.com', rol: 'admin'},
        {id:'u2', user: 'pikmin', pwd: 'pik123', email: 'pikmin@alltasks.com', rol: 'user'},
        {id: 'u3', user: 'ras', pwd: 'aaa123', email:'aaa@aa.com', rol:'user'}
    ]);
    saveProjects([
        { id: 'p1', title: 'Proyecto del admin', owner: 'u1', members: [] },
        { id: 'p2', title: 'Proyecto de ana',    owner: 'u2', members: ['u3'] },
    ]);
}
*/

function read(key){
    return JSON.parse(localStorage.getItem(key)) || []; //JSON.parse convierte el string guardado en array
}

function save(key,data){
    localStorage.setItem(key, JSON.stringify(data));
}

//acceso a las colecciones. Similar al getters y setters en las clases

function getUsers() {return read(KEY_USERS);}
function saveUsers(u){save(KEY_USERS, u);}
function getProjects(){return read(KEY_PROJECTS);}
function saveProjects(p){save(KEY_PROJECTS, p);}
function getCards(){return read(KEY_CARDS);}
function saveCards(c){save(KEY_CARDS, c);}

function newID(y){
    return y + Date.now() + Math.random().toString(36).slice(2,6);
}

function createCard(data){
    const cards = getCards();
    const card = {
        _id: newID('c'),
        projectId: data.projectId,
        title: data.title,
        desc: data.desc,
        state: data.state || 'idea',
        owner: data.owner,
        members: data.members || [],
        tasks: data.tasks || [],
    };
    cards.push(card);
    saveCards(cards);
    return card;
};

function searchCard(id){
    return getCards().find(c=> c._id === id) || null;
}

function saveCard(actCard){
    const cards = getCards();
    const i = cards.findIndex(c=> c._id === actCard._id);
    if(i === -1) return false;
    cards[i] = actCard;
    saveCards(cards);
    return true;
}

function createProject(nombre, idOwner){
    const projects = getProjects();
    const project = {
        _id: newID('p'),
        title: nombre,
        owner: idOwner,
        members: [],
        createdAt: Date.now(),
    };
    projects.push(project);
    saveProjects(projects);
    return project;
}

function searchProject(id){
    return getProjects().find(p=>p._id === id) || null;
}

function addMember(idProject, idUser){
    const projects = getProjects();
    const project = projects.find(p=>p._id===idProject);
    if(!project)return false;
    if(!project.members.includes(idUser)){
        project.members.push(idUser);
        saveProjects(projects);
    }
    return true;
}
