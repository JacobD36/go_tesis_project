package logger

import (
	"log"
	"os"
)

// Logger es una interfaz simple para logging
type Logger interface {
	Info(msg string)
	Error(msg string)
	Warn(msg string)
}

// SimpleLogger implementa Logger usando el paquete log estándar
type SimpleLogger struct {
	infoLogger  *log.Logger
	errorLogger *log.Logger
	warnLogger  *log.Logger
}

// NewSimpleLogger crea una nueva instancia de SimpleLogger
func NewSimpleLogger() *SimpleLogger {
	return &SimpleLogger{
		infoLogger:  log.New(os.Stdout, "INFO: ", log.Ldate|log.Ltime|log.Lshortfile),
		errorLogger: log.New(os.Stderr, "ERROR: ", log.Ldate|log.Ltime|log.Lshortfile),
		warnLogger:  log.New(os.Stdout, "WARN: ", log.Ldate|log.Ltime|log.Lshortfile),
	}
}

// Info registra un mensaje informativo
func (l *SimpleLogger) Info(msg string) {
	l.infoLogger.Println(msg)
}

// Error registra un mensaje de error
func (l *SimpleLogger) Error(msg string) {
	l.errorLogger.Println(msg)
}

// Warn registra un mensaje de advertencia
func (l *SimpleLogger) Warn(msg string) {
	l.warnLogger.Println(msg)
}
