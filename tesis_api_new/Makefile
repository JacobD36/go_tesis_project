.PHONY: help build run test clean docker-up docker-down air-install dev-watch

help: ## Muestra esta ayuda
	@grep -E '^[a-zA-Z_-]+:.*?## .*$$' $(MAKEFILE_LIST) | sort | awk 'BEGIN {FS = ":.*?## "}; {printf "\033[36m%-20s\033[0m %s\n", $$1, $$2}'

install: ## Instala las dependencias
	go mod download
	go mod tidy

air-install: ## Instala Air para hot reload
	go install github.com/cosmtrek/air@latest

build: ## Compila la aplicación
	go build -o bin/api cmd/api/main.go

run: ## Ejecuta la aplicación
	go run cmd/api/main.go

dev-watch: air-install ## Ejecuta la aplicación con hot reload (requiere Air)
	air -c .air.toml

test: ## Ejecuta los tests
	go test -v ./...

clean: ## Limpia archivos generados
	rm -rf bin/
	rm -rf tmp/
	rm -f exported_data.csv
	rm -f build-errors.log

docker-up: ## Levanta los servicios de Docker (MongoDB) para producción
	docker-compose -f ../docker-compose.yml up -d

docker-down: ## Detiene los servicios de Docker de producción
	docker-compose -f ../docker-compose.yml down

docker-logs: ## Muestra los logs de Docker (producción)
	docker-compose -f ../docker-compose.yml logs -f

docker-prod: ## Levanta todos los servicios en modo producción
	docker-compose -f ../docker-compose.yml up --build

docker-dev-up: ## Levanta los servicios en modo desarrollo con hot reload
	docker-compose -f ../docker-compose.dev.yml up --build -d

docker-dev-down: ## Detiene los servicios de desarrollo
	docker-compose -f ../docker-compose.dev.yml down

docker-dev-logs: ## Muestra los logs de Docker (desarrollo)
	docker-compose -f ../docker-compose.dev.yml logs -f

dev: docker-up run ## Levanta Docker y ejecuta la aplicación

fmt: ## Formatea el código
	go fmt ./...

lint: ## Ejecuta el linter
	golangci-lint run

.DEFAULT_GOAL := help
