await inicializar();

const KEY_CURRENT = 'alltasks_currentProject';

const user = autorizacion();
const proId = sessionStorage.getItem(KEY_CURRENT);
const project = proId ? searchProject(proId) : null;

console.log('id de sesión-proyecto:', proId, '| usuario:', user && user._id, '| proyecto encontrado:', project);


if(!user){
    window.location.href = 'login.html';
}else if (!project || !puedesVerProyecto(project, user)){
    window.location.href = 'index.html';
}else{
    arrancar();
}

function arrancar(){
    const displayToDo = document.getElementById('displayToDo');
    const displayIdeas = document.getElementById('displayIdeas');
    const displayDoing = document.getElementById('displayDoing');
    const displayDone = document.getElementById('displayDone');


    const estados = {
        idea: displayIdeas,
        todo: displayToDo,
        doing: displayDoing,
        done: displayDone
    };

    const statusCol = Object.fromEntries(
        Object.entries(estados).map(([estado, col]) => [col.id, estado])
    );

    const taskList = document.querySelector('#taskList');
    const btnAbrir = document.getElementById('newC');
    const btnCrear = document.getElementById('createCard');
    const form = document.getElementById('modal');
    const formT = document.getElementById('modalT');
    const errTit = document.getElementById('errorTit');
    const errTask = document.getElementById('errorTask');
    const overlayCard = document.getElementById('newCard');
    const overlayTask = document.getElementById('newTask');
    const btnShare = document.getElementById('btnShareProject');
    const btnAddShare = document.getElementById('btnAddShare');
    const errShare = document.getElementById('shareError');
    const overlayShare = document.getElementById('newShare');

    const userShare = document.getElementById('shareUser');
   
    const userMenu = document.getElementById('userMenu');
    const userBtn = document.getElementById('userBtn');
    const userDropdown = document.getElementById('userDropdown');
    const profilePic = document.getElementById('profilePic');
    const btnLogout = document.getElementById('btnLogout');

    profilePic.hidden = true;
    userMenu.hidden = false;
    userBtn.textContent = user.user;

    

    function toggleMenu(open){
        userDropdown.hidden = !open;
        userBtn.setAttribute('aria-expanded', String(open));
    }
    userBtn.addEventListener('click', () => toggleMenu(userDropdown.hidden));
    document.addEventListener('click', (e) =>{
        if(!userMenu.contains(e.target)) toggleMenu(false);
    });
    btnLogout.addEventListener('click', adeus); //borra sesión en auth.js

    function projectCards(){
        return getCards().filter(c=> c.projectId === project._id);
    }

    function displayTask(list, task, cardData, tieneAcceso){
        const clone = taskList.content.cloneNode(true);
        clone.querySelector('.name-task').textContent = task.name;
        const check = clone.querySelector('.check-task');
        check.checked = !!task.completed;
        if(tieneAcceso){
            check.addEventListener('change', () => toggleTask(cardData, task._id, check.checked));
        }else{
            check.disabled = true;
        }
        list.appendChild(clone);
    }

    function toggleTask(cardData, taskId, completed){
        const t = cardData.tasks.find(t=> t._id === taskId);
        if(!t) return;
        t.completed = completed;
        saveCard(cardData); //que persista en el localStorage
    }

    function displayCard(cardData){
        const tieneAcceso = puedesTrabajarTarjeta(cardData, user);
        const puedeGestionar = puedesGestionarTarjeta(cardData, user);
        const card = document.createElement('div');
        card.className='card' + (tieneAcceso ? '' : ' muted');
        card.dataset.id = cardData._id;
        card.dataset.canMove = String(puedeGestionar);

        const title = document.createElement('h3');
        title.textContent = cardData.title;
        const desc = document.createElement('p');
        desc.textContent = cardData.desc || '';
        const list = document.createElement('ul');
        list.className = 'task-list';


        if(puedeGestionar){
            const btnTasks = document.createElement('a');
            btnTasks.className='btnTask';
            btnTasks.textContent='+ Tareas';
            btnTasks.addEventListener('click', () => {
                actCard = cardData;
                errTask.hidden = true;
                overlayTask.classList.add('activo');
            });

            const btnShareCard = document.createElement('a');
            btnShareCard.className = 'btnTask';
            btnShareCard.textContent = 'Compartir';
            btnShareCard.addEventListener('click', () =>{
                cardShare = {tipo: 'tarjeta', card: cardData};
                openShare();
            });
            card.append(title, desc, document.createElement('hr'), list, btnTasks, btnShareCard);
        }else{
            card.append(title, desc, document.createElement('hr'), list);
        }
        cardData.tasks.forEach(t=> displayTask(list, t, cardData, tieneAcceso));
        (estados[cardData.state] || estados.idea).appendChild(card);

    }

    function renderizar(){
        Object.values(estados).forEach(col => col.innerHTML = '');
        projectCards().forEach(displayCard);
    }

    function newCard(){
        const title = document.getElementById('nameCard').value.trim();
        const desc = document.getElementById('descCard').value;
        if(title === ''){
            errTit.hidden = false;
            return;
        }
        errTit.hidden = true;

        const card = createCard({
            projectId: project._id,
            title,
            desc,
            state: 'idea',
            owner: user._id,
            members: []
        });
        displayCard(card);
        overlayCard.classList.remove('activo');
        form.reset();
    }

    let actCard = null;

    function newTask(){
        if(!actCard) return;
        const name = document.getElementById('nameTask').value.trim();
        if(name === ''){
            errTask.hidden = false;
            return;
        }
        errTask.hidden = true;
        const task = {
            _id: newID('t'),
            name,
            completed: false
        };
        actCard.tasks.push(task);
        saveCard(actCard);

        const ul = document.querySelector(`.card[data-id="${actCard._id}"] .task-list`);
        if(ul) displayTask(ul, task, actCard, true);

        overlayTask.classList.remove('activo');
        formT.reset();
        actCard=null;
    }

    btnShare.style.display = puedesGestionarProyecto(project, user) ? '' : 'none';
    btnAbrir.style.display = puedesGestionarProyecto(project, user) ? '' : 'none';
    //si puede gestionar el proyecto, que muestre el botón sino no se muestra.

    function addShared(){
        const name = userShare.value.trim();
        if(!name) return;

        const find = getUsers().find(u=> u.user === name);
        if(!find) {
            errShare.textContent = "Mmm... este usuario no figura...";
        errShare.hidden = false;
        return;
        }

        if(cardShare.tipo === 'proyecto'){
            if(find._id === project.owner){
                errShare.textContent = "Meu... eres el dueño del proyecto";
                errShare.hidden = false;
                return;
            }
            if(!addMember(project._id, find._id)){
                errShare.textContent = "Pues no se pudo añadir, prueba de nuevo";
                errShare.hidden = false;
                return;
            }
        }else{
            const card = cardShare.card;
            if(!card.members.includes(find._id)){
                card.members.push(find._id);
                if(!saveCard(card)){
                    errShare.textContent = "Pues no se pudo añadir...";
                    errShare.hidden = false;
                    return;
                }
            }
        }

        overlayShare.classList.remove('activo');
    }

    const drake = dragula(Object.values(estados),{
        moves: (el) => el.dataset.canMove === 'true',
    });
    let origin = null;

    drake.on('drag', (el, source) => {
        origin = {source, next: el.nextElementSibling};
    });

    drake.on('drop', (el, target) => {
        const back = () => origin && origin.source.insertBefore(el, origin.next);
        const newStatus = target && statusCol[target.id];
        if(!newStatus) {
            back();
            return;
        }

        const cardData = projectCards().find(c => c._id ===  el.dataset.id);
        if(!cardData) {
            back();
            return;
        } 
        if(cardData.state !== newStatus){
            cardData.state = newStatus;
            if(!saveCard(cardData)) back(); //por si falla el guardado
        }
    });

    btnAbrir.addEventListener('click', () => {
        errTit.hidden = true;
        overlayCard.classList.add('activo');
    });
    btnCrear.addEventListener('click', newCard);
    btnAddShare.addEventListener('click', addShared);
    document.getElementById('createTask').addEventListener('click', newTask);
    form.addEventListener('submit', (e) => e.preventDefault());
    formT.addEventListener('submit', (e) => e.preventDefault());
    document.getElementById('btnCancelShare').addEventListener('click', () => {
        overlayShare.classList.remove('activo');
    });

    let cardShare = null;

    btnShare.addEventListener('click', () =>{
        cardShare = {tipo: 'proyecto'};
        openShare();
    });

    function openShare(){
        errShare.hidden = true;
        userShare.value = '';
        overlayShare.classList.add('activo');
    }

    renderizar();


}