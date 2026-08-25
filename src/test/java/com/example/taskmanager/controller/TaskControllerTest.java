package com.example.taskmanager.controller;

import com.example.taskmanager.entity.Task;
import com.example.taskmanager.exception.GlobalExceptionHandler;
import com.example.taskmanager.exception.TaskNotFoundException;
import com.example.taskmanager.service.TaskService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import java.util.List;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;
import static org.mockito.ArgumentMatchers.eq;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.mockito.Mockito.doThrow;

@WebMvcTest(TaskController.class)
@Import(GlobalExceptionHandler.class)
class TaskControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private TaskService taskService;

    @Test
    void shouldReturnAllTasks() throws Exception {

        Task task = new Task();
        task.setId(1L);
        task.setTitle("Test task");
        task.setDescription("Descrizione");
        task.setCompleted(false);

        when(taskService.getAllTasks()).thenReturn(List.of(task));

        mockMvc.perform(get("/api/v1/tasks"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].id").value(1))
                .andExpect(jsonPath("$[0].title").value("Test task"))
                .andExpect(jsonPath("$[0].description").value("Descrizione"))
                .andExpect(jsonPath("$[0].completed").value(false));
    }

    @Test
    void shouldReturnTaskById() throws Exception {

        Task task = new Task();
        task.setId(1L);
        task.setTitle("Test task");
        task.setDescription("Descrizione");
        task.setCompleted(false);

        when(taskService.getTaskById(1L)).thenReturn(task);

        mockMvc.perform(get("/api/v1/tasks/1"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(1))
                .andExpect(jsonPath("$.title").value("Test task"));
    }

    @Test
    void shouldReturn404WhenTaskDoesNotExist() throws Exception {

        when(taskService.getTaskById(999L))
                .thenThrow(new TaskNotFoundException(999L));

        mockMvc.perform(get("/api/v1/tasks/999"))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.error")
                        .value("Task con id 999 non trovata"));
    }

    @Test
    void shouldCreateTask() throws Exception {

        Task savedTask = new Task();
        savedTask.setId(5L);
        savedTask.setTitle("Nuova task");
        savedTask.setDescription("Descrizione");
        savedTask.setCompleted(false);

        when(taskService.createTask(any(Task.class)))
                .thenReturn(savedTask);

        mockMvc.perform(post("/api/v1/tasks")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                    "title": "Nuova task",
                                    "description": "Descrizione",
                                    "completed": false
                                }
                                """))
                .andExpect(status().isCreated())
                .andExpect(header().string(
                        "Location",
                        "/api/v1/tasks/5"
                ))
                .andExpect(jsonPath("$.id").value(5))
                .andExpect(jsonPath("$.title").value("Nuova task"))
                .andExpect(jsonPath("$.description").value("Descrizione"))
                .andExpect(jsonPath("$.completed").value(false));
    }

    @Test
    void shouldReturn400WhenCreatingTaskWithEmptyTitle() throws Exception {

        mockMvc.perform(post("/api/v1/tasks")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                            {
                                "title": "",
                                "description": "Test validazione",
                                "completed": false
                            }
                            """))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.error")
                        .value("Errore di validazione"))
                .andExpect(jsonPath("$.fields.title")
                        .value("Il titolo è obbligatorio"));
    }
    @Test
    void shouldUpdateTask() throws Exception {

        Task updatedTask = new Task();
        updatedTask.setId(5L);
        updatedTask.setTitle("Task aggiornata");
        updatedTask.setDescription("Descrizione aggiornata");
        updatedTask.setCompleted(true);

        when(taskService.updateTask(eq(5L), any(Task.class)))
                .thenReturn(updatedTask);

        mockMvc.perform(put("/api/v1/tasks/5")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                            {
                                "title": "Task aggiornata",
                                "description": "Descrizione aggiornata",
                                "completed": true
                            }
                            """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(5))
                .andExpect(jsonPath("$.title").value("Task aggiornata"))
                .andExpect(jsonPath("$.description").value("Descrizione aggiornata"))
                .andExpect(jsonPath("$.completed").value(true));
    }
    @Test
    void shouldReturn400WhenUpdatingTaskWithEmptyTitle() throws Exception {

        mockMvc.perform(put("/api/v1/tasks/5")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                            {
                                "title": "",
                                "description": "Titolo vuoto",
                                "completed": false
                            }
                            """))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.error")
                        .value("Errore di validazione"))
                .andExpect(jsonPath("$.fields.title")
                        .value("Il titolo è obbligatorio"));
    }
    @Test
    void shouldDeleteTask() throws Exception {

        mockMvc.perform(
                        delete("/api/v1/tasks/5")
                )
                .andExpect(status().isNoContent());
    }
    @Test
    void shouldReturn404WhenDeletingTaskDoesNotExist() throws Exception {

        doThrow(new TaskNotFoundException(999L))
                .when(taskService)
                .deleteTask(999L);

        mockMvc.perform(delete("/api/v1/tasks/999"))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.error")
                        .value("Task con id 999 non trovata"));
    }
}