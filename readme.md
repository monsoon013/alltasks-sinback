# Gestor de tareas similar a Trello con HTML, CSS y JS (sin backend)

## Introducción

El objetivo de esta práctica era crear un gestor de tareas estilo Kanban con tarjetas repartidas entre; Idea, To do, Doing y Done, divididas en proyectos. Tanto los proyectos como las tarjetas pueden ser compartidas entre usuarios. En mi caso, los usuarios con acceso al proyecto pueden ver todas las tarjetas con sus tareas, pero SOLO pueden editar aquellas en las que tienen permiso para editar / les han sido asignadas. Únicamente el propietario y el admin del gestor pueden crear nuevas tareas en el proyecto. Los usuarios que lo tienen compartido sólo pueden marcar la tarea como completada.

También, era esencial añadir un Drag & Drop en los proyectos, en mi caso uso Dragula por su guía sencilla y eficiente en cuanto a código. 


## Diagrama de clases





## Funcionalidades básicas

- `inicilizar()`: 
- `loggeo()`/ `registreo()` / `actualUser()`:
- `autorizacion()`:
- `save()`/ `read()`/ `addMember()`/ `createCard()` / `getCards()`/ ... : funciones CRUD para usuarios, tarjetas y proyectos. 
- **Cuatro funciones que permiten revisar si el usuario puede ver y/o gestionar proyectos y tarjetas**: 
    Revisan según la jerarquía de admin > owner > user, es decir, el admin siempre podrá ver/modificar/trabajar en cada tarjeta de todos los proyectos. Al comprobar si el usuario es admin con `eresAdmin()`, comprueba si el usuario es propietario con `eresPropietario()`. En caso de `false`, comprueba si el usuario está dentro de la lista de miembros de los proyectos y de las tarjetas. En caso negativo en la tarjeta, el usuario ve la tarjeta pero muted/disabled.
- **Sistema de drag&drop de dragula**:
- 

