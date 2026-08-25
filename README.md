# Task Manager API

REST API per la gestione di task, sviluppata con **Java 21**, **Spring Boot**, **Spring Data JPA** e **MySQL**.

Il progetto è stato realizzato come esercizio pratico per comprendere la struttura di una REST API Java moderna, la separazione tra **Entity e DTO**, la validazione degli input, la gestione centralizzata degli errori e i test automatici.

---

## Tecnologie utilizzate

- Java 21
- Spring Boot
- Spring Web
- Spring Data JPA
- Hibernate
- MySQL
- Maven
- JUnit 5
- Mockito
- MockMvc
- Jakarta Validation
- Docker / Docker Compose

---

## Funzionalità

L'API permette di:

- creare una task
- ottenere tutte le task
- ottenere una task tramite ID
- modificare una task
- eliminare una task
- validare i dati ricevuti
- gestire le task inesistenti tramite `404 Not Found`
- restituire errori di validazione tramite `400 Bad Request`

---

## Struttura del progetto

```text
src/
├── main/
│   └── java/
│       └── com/example/taskmanager/
│           ├── controller/
│           │   └── TaskController.java
│           │
│           ├── dto/
│           │   ├── TaskRequest.java
│           │   └── TaskResponse.java
│           │
│           ├── entity/
│           │   └── Task.java
│           │
│           ├── exception/
│           │   ├── GlobalExceptionHandler.java
│           │   └── TaskNotFoundException.java
│           │
│           ├── repository/
│           │   └── TaskRepository.java
│           │
│           ├── service/
│           │   └── TaskService.java
│           │
│           └── TaskManagerApiApplication.java
│
└── test/
    └── java/
        └── com/example/taskmanager/
            ├── TaskManagerApiApplicationTests.java
            ├── controller/
            │   └── TaskControllerTest.java
            └── service/
                └── TaskServiceTest.java
```

---

## Architettura

Il progetto segue una struttura a livelli:

```text
HTTP Request
     ↓
Controller
     ↓
Service
     ↓
Repository
     ↓
MySQL
```

### Controller

Gestisce le richieste HTTP e gli endpoint REST.

### Service

Contiene la logica applicativa e gestisce la ricerca, modifica e cancellazione delle task.

### Repository

Utilizza Spring Data JPA per comunicare con il database.

### Entity

Rappresenta la tabella `tasks` del database.

### DTO

I DTO separano il modello utilizzato dall'API dall'Entity del database.

- `TaskRequest` → dati ricevuti dall'API
- `TaskResponse` → dati restituiti dall'API

### Exception Handler

`GlobalExceptionHandler` gestisce centralmente gli errori dell'applicazione, come:

- task non trovata
- errori di validazione

---

## Database

Il progetto utilizza MySQL.

Il database viene configurato tramite Docker Compose.

Per avviare il database:

```bash
docker compose up -d
```

Per verificare i container:

```bash
docker compose ps
```

Per fermare il database:

```bash
docker compose down
```

---

## Configurazione

La configurazione del database si trova in:

```text
src/main/resources/application.properties
```

L'applicazione utilizza MySQL sulla porta configurata nel progetto.

---

## Avvio dell'applicazione

Dopo aver avviato il database, avviare Spring Boot con:

```bash
./mvnw spring-boot:run
```

L'API sarà disponibile all'indirizzo:

```text
http://localhost:8080
```

---

## API

Base URL:

```text
http://localhost:8080/api/v1/tasks
```

### GET - tutte le task

```http
GET /api/v1/tasks
```

Esempio:

```bash
curl -i http://localhost:8080/api/v1/tasks
```

Risposta:

```json
[
  {
    "id": 2,
    "title": "Test validazione",
    "description": "Proviamo @Valid",
    "completed": false
  }
]
```

---

### GET - task tramite ID

```http
GET /api/v1/tasks/{id}
```

Esempio:

```bash
curl -i http://localhost:8080/api/v1/tasks/4
```

Risposta:

```json
{
  "id": 4,
  "title": "Studiare Spring Boot - aggiornato",
  "description": "DTO, validation e test",
  "completed": true
}
```

Se la task non esiste:

```http
404 Not Found
```

Esempio:

```json
{
  "error": "Task con id 999 non trovata"
}
```

---

### POST - creare una task

```http
POST /api/v1/tasks
```

Esempio:

```bash
curl -i -X POST http://localhost:8080/api/v1/tasks \
-H "Content-Type: application/json" \
-d '{"title":"Studiare Spring Boot","description":"Test creazione valida","completed":false}'
```

Risposta:

```http
201 Created
```

Esempio:

```json
{
  "id": 5,
  "title": "Studiare Spring Boot",
  "description": "Test creazione valida",
  "completed": false
}
```

La risposta include anche l'header:

```text
Location: /api/v1/tasks/5
```

---

### PUT - modificare una task

```http
PUT /api/v1/tasks/{id}
```

Esempio:

```bash
curl -i -X PUT http://localhost:8080/api/v1/tasks/5 \
-H "Content-Type: application/json" \
-d '{"title":"Task aggiornata con DTO","description":"Test PUT con validation","completed":true}'
```

Risposta:

```http
200 OK
```

Esempio:

```json
{
  "id": 5,
  "title": "Task aggiornata con DTO",
  "description": "Test PUT con validation",
  "completed": true
}
```

Se il titolo è vuoto:

```http
400 Bad Request
```

Risposta:

```json
{
  "error": "Errore di validazione",
  "fields": {
    "title": "Il titolo è obbligatorio"
  }
}
```

---

### DELETE - eliminare una task

```http
DELETE /api/v1/tasks/{id}
```

Esempio:

```bash
curl -i -X DELETE http://localhost:8080/api/v1/tasks/5
```

Risposta:

```http
204 No Content
```

---

## Validazione

La creazione e la modifica delle task utilizzano la validazione Jakarta.

Il campo `title` è obbligatorio.

Esempio di richiesta non valida:

```json
{
  "title": "",
  "description": "Titolo vuoto",
  "completed": false
}
```

Risposta:

```http
400 Bad Request
```

con un messaggio di errore strutturato.

---

## Gestione degli errori

L'applicazione utilizza un `@RestControllerAdvice` per gestire centralmente le eccezioni.

### Task inesistente

```http
GET /api/v1/tasks/999
```

Risposta:

```http
404 Not Found
```

```json
{
  "error": "Task con id 999 non trovata"
}
```

### Errore di validazione

```http
400 Bad Request
```

```json
{
  "error": "Errore di validazione",
  "fields": {
    "title": "Il titolo è obbligatorio"
  }
}
```

---

## Test

Il progetto contiene test per:

- Service layer
- Controller
- gestione delle task inesistenti
- creazione delle task
- validazione
- risposta HTTP
- gestione degli errori

Per eseguire tutti i test:

```bash
./mvnw test
```

Il progetto è stato verificato con:

```text
Tests run: 11
Failures: 0
Errors: 0
Skipped: 0

BUILD SUCCESS
```

---

## Maven

Per compilare il progetto:

```bash
./mvnw clean package
```

Per eseguire i test:

```bash
./mvnw test
```

Per avviare l'applicazione:

```bash
./mvnw spring-boot:run
```

---

## Git

Il progetto è versionato con Git e pubblicato su GitHub.

Repository:

https://github.com/erGiappa/task-manager-api

---

## Obiettivo del progetto

Il progetto rappresenta una prima implementazione completa di una REST API Java con:

- architettura a livelli
- persistenza relazionale
- DTO
- validazione
- gestione centralizzata degli errori
- test automatici
- Docker
- versionamento Git
- pubblicazione su GitHub
