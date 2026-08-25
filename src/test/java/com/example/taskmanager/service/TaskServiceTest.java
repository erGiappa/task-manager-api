package com.example.taskmanager.service;

import com.example.taskmanager.entity.Task;
import com.example.taskmanager.exception.TaskNotFoundException;
import com.example.taskmanager.repository.TaskRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class TaskServiceTest {

    @Mock
    private TaskRepository taskRepository;

    @InjectMocks
    private TaskService taskService;

    @Test
    void shouldReturnAllTasks() {
        Task task = new Task();
        task.setId(1L);
        task.setTitle("Test task");

        when(taskRepository.findAll()).thenReturn(List.of(task));

        List<Task> result = taskService.getAllTasks();

        assertEquals(1, result.size());
        assertEquals("Test task", result.get(0).getTitle());

        verify(taskRepository).findAll();
    }

    @Test
    void shouldReturnTaskById() {
        Task task = new Task();
        task.setId(1L);
        task.setTitle("Test task");

        when(taskRepository.findById(1L)).thenReturn(Optional.of(task));

        Task result = taskService.getTaskById(1L);

        assertNotNull(result);
        assertEquals("Test task", result.getTitle());

        verify(taskRepository).findById(1L);
    }

    @Test
    void shouldCreateTask() {
        Task task = new Task();
        task.setTitle("Nuova task");

        when(taskRepository.save(task)).thenReturn(task);

        Task result = taskService.createTask(task);

        assertEquals("Nuova task", result.getTitle());

        verify(taskRepository).save(task);
    }

    @Test
    void shouldThrowExceptionWhenUpdatingMissingTask() {
        when(taskRepository.findById(999L)).thenReturn(Optional.empty());

        Task task = new Task();
        task.setTitle("Test");

        assertThrows(
                TaskNotFoundException.class,
                () -> taskService.updateTask(999L, task)
        );

        verify(taskRepository).findById(999L);
        verify(taskRepository, never()).save(any());
    }


}
