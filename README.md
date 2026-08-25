# Task Manager API

REST API per la gestione di task, sviluppata con Spring Boot, Spring Data JPA e MySQL.

Il progetto è stato realizzato come esercizio pratico per comprendere la struttura di una REST API Java moderna, la separazione tra Entity e DTO, la validazione degli input, la gestione centralizzata degli errori e i test automatici.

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