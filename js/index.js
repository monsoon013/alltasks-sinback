await inicializar();

const user = autorizacion();

if(user){ //no hace falta una prueba de si es null, ya que autorización ya lo hace
    const cont = document.getElementById('projects');
    const btnNuevo = document.getElementById('btnNewProject');
    const namePro = document.getElementById('nameProject');
    const create = document.getElementById('createProject');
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


    function renderizado(){
        cont.innerHTML='';

        const visibles = getProjects().filter(p => puedesVerProyecto(p, user));
        if(visibles.length === 0){
            cont.innerHTML = '<p id=mensajeVacio >Creo que estamos en el vacío mismo, crea algo, no sé</p>';
            return;
        }

        visibles.forEach(p=>{
            const div = document.createElement('div')
            div.className = 'proyecto';
            const title = document.createElement('h3');
            title.textContent = p.title;
            const tipo = document.createElement('span');
            if(p.owner === user._id){
                tipo.textContent = 'Propio';
            }else{
                tipo.textContent = 'Compartido';
            }
            if(puedesGestionarProyecto(p,user)){
                const btnShare = document.createElement('button');
                btnShare.textContent = 'Compartir';
                btnShare.addEventListener('click', (e) =>{
                    e.stopPropagation(); //evita cualquier evento fuera del div
                    actProyect = p;
                    openShare();
                });
                div.append(title, tipo, btnShare);
            }else{
                div.append(title, tipo);
            }

            div.addEventListener('click', () =>{
                sessionStorage.setItem('alltasks_currentProject', p._id);
                window.location.href = 'project.html';
            });
            
            cont.appendChild(div);
        });

    }
    function openModal(){
        document.getElementById('newProject').classList.add('activo');
    }

    function newProject(){
        const name = namePro.value.trim();
        if(name === '') return;
        createProject(name, user._id);
        namePro.value = '';
        renderizado();
        document.getElementById('newProject').classList.remove('activo');
    }

    btnNuevo.addEventListener('click', openModal);
    create.addEventListener('click', newProject );
    namePro.addEventListener('keydown', (e) =>{
        if(e.key === 'Enter'){
            e.preventDefault();
            newProject();
        }
    });

    let actProyect = null;

    function addShared(){
        if(!actProyect) return;
        const name = userShare.value.trim();
        if(!name) return;

        const find = getUsers().find(u => u.user === name);
        if(!find){
            errShare.textContent = "Mmm... este usuario no figura...";
            errShare.hidden = false;
            return;
        }
        if(find._id === actProyect.owner){
            errShare.textContent = "Meu... es el dueño del proyecto";
            errShare.hidden = false;
            return;
        }
        if(!addMember(actProyect._id, find._id)){
            errShare.textContent = "Pues no se pudo añadir, prueba de nuevo";
            errShare.hidden = false;
            return;
        }

        overlayShare.classList.remove('activo');
    }

    function openShare(){
        errShare.hidden = true;
        userShare.value = '';
        overlayShare.classList.add('activo');
    }
    document.getElementById('btnAddShare').addEventListener('click', addShared);
    document.getElementById('btnCancelShare').addEventListener('click', () => {
        overlayShare.classList.remove('activo');
    });


    renderizado();
}