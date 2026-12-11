# Gestor de tareas similar a Trello con HTML, CSS y JS (sin backend)

## Introducción

El objetivo de esta práctica era crear un gestor de tareas estilo Kanban con tarjetas repartidas entre; Idea, To do, Doing y Done, divididas en proyectos. Tanto los proyectos como las tarjetas pueden ser compartidas entre usuarios. En mi caso, los usuarios con acceso al proyecto pueden ver todas las tarjetas con sus tareas, pero SOLO pueden editar aquellas en las que tienen permiso para editar / les han sido asignadas. Únicamente el propietario y el admin del gestor pueden crear nuevas tareas en el proyecto. Los usuarios que lo tienen compartido sólo pueden marcar la tarea como completada.

También era esencial añadir un Drag & Drop en los proyectos, en mi caso uso Dragula por su guía sencilla y eficiente en cuanto a código. Sólo el propietario y el admin pueden mover las tarjetas.


## Diagrama de clases

![Diagrama de clases de allTasks](img/Diagrama_de_clases.png)



## Funcionalidades básicas

#### `inicializar()`
Función que se encarga de cargar el `seed.json`.
#### `loggeo()`/ `registreo()` / `actualUser()`:
Funciones que validan las credenciales y guardan el `_id` del usuario en la sesión. 
#### `autorizacion()`:
Se encarga de comprobar que el usuario está loggeado para poder acceder a las páginas. Si no lo está, redirige a `login.html`
#### `save()`/ `read()`/ `addMember()`/ `createCard()` / `getCards()`/ ...  
Funciones CRUD para usuarios, tarjetas y proyectos. Actualizan los datos de la sesión cada vez que surge algún cambio (se crea un usuario, se crea o se mueve una tarjeta, ...)
#### **`puedesGestionarProyecto()` / `puedesVerProyecto()` / ...** 
Revisan según la jerarquía de admin > owner > user, es decir, el admin siempre podrá ver/modificar/trabajar en cada tarjeta de todos los proyectos. Al comprobar si el usuario es admin con `eresAdmin()`, comprueba si el usuario es propietario con `eresPropietario()`. En caso de `false`, comprueba si el usuario está dentro de la lista de miembros de los proyectos y de las tarjetas. En caso negativo en la tarjeta, el usuario ve la tarjeta pero muted/disabled.
#### **Sistema de drag&drop de dragula**
`moves` consulta a la sesión si puede el usuario actual puede mover la tarjeta. `drop` en caso de que el guardado del nuevo estado falle, devuelve la tarjeta a su posición original.
#### **`renderizado()`**
"Pintan" todos los listados y tableros desde los datos


## Principales problemas y soluciones

### Inconsistencia `id` / `_id`
Un error bastante absurdo, pero al crear las funciones de `registreo()` y `createCard()`, las cuales tiene `_id` y son el esquema para trabajar con las funciones respectivas, varias veces desperdicié tiempo sin saber por qué no leía el `id`correctamente.

### Scope de bloqueo
El botón '+ Tareas' lo declaré con const dentro de un `if` y lo reutilizaba en el `else`, lo que hacía que no continuara el render de cada tarjeta ajena. Acabé llevando los permisos a una función `displayCard()`para evitar referencias fuera del bloque.

### Tarjetas que cambian de columnas según el usuario
Al crear una tarjeta y conectarme con el usuario que la tiene compartida, a momentos la tarjeta se mueve de columna. Es decir, si el propietario la estableció en To Do, el usuario compartido la ve en Idea. No tengo solución porque, al volver a conectarme con el Propietario, se solucionaba. Entiendo que es un bug propio del localStorage.






