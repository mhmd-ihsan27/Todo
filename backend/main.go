package main

import (
	"log"
	"net/http"
	"os"

	"todo-backend/models"

	"github.com/gin-contrib/cors"
	"github.com/gin-gonic/gin"
	"github.com/joho/godotenv"
	"gorm.io/driver/postgres"
	"gorm.io/gorm"
)

var db *gorm.DB

func initDB() {
	godotenv.Load()
	dsn := "host=" + os.Getenv("DB_HOST") +
		" user=" + os.Getenv("DB_USER") +
		" password=" + os.Getenv("DB_PASSWORD") +
		" dbname=" + os.Getenv("DB_NAME") +
		" port=" + os.Getenv("DB_PORT") +
		" sslmode=disable TimeZone=Asia/Jakarta"
	var err error
	db, err = gorm.Open(postgres.Open(dsn), &gorm.Config{})
	if err != nil {
		log.Fatal("Gagal koneksi ke DB:", err)
	}
	db.AutoMigrate(&models.Todo{})
}

func main() {
	initDB()
	r := gin.Default()
	r.Use(cors.Default())

	// GET /api/todos
	r.GET("/api/todos", func(c *gin.Context) {
		var todos []models.Todo
		query := db.Model(&models.Todo{})
		if completed := c.Query("completed"); completed != "" {
			query = query.Where("completed = ?", completed == "true")
		}
		if priority := c.Query("priority"); priority != "" {
			query = query.Where("priority = ?", priority)
		}
		query.Find(&todos)
		c.JSON(http.StatusOK, todos)
	})

	// POST /api/todos
	r.POST("/api/todos", func(c *gin.Context) {
		var input models.Todo
		if err := c.ShouldBindJSON(&input); err != nil {
			c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
			return
		}
		if len(input.Title) < 3 {
			c.JSON(http.StatusBadRequest, gin.H{"error": "Title minimal 3 karakter"})
			return
		}
		if input.Priority == "" {
			input.Priority = "Medium"
		}
		if input.Priority != "Low" && input.Priority != "Medium" && input.Priority != "High" {
			c.JSON(http.StatusBadRequest, gin.H{"error": "Priority harus Low, Medium, atau High"})
			return
		}
		db.Create(&input)
		c.JSON(http.StatusCreated, input)
	})

	// PUT /api/todos/:id
	r.PUT("/api/todos/:id", func(c *gin.Context) {
		var todo models.Todo
		if err := db.First(&todo, c.Param("id")).Error; err != nil {
			c.JSON(http.StatusNotFound, gin.H{"error": "Todo tidak ditemukan"})
			return
		}
		var input models.Todo
		if err := c.ShouldBindJSON(&input); err != nil {
			c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
			return
		}
		if len(input.Title) < 3 {
			c.JSON(http.StatusBadRequest, gin.H{"error": "Title minimal 3 karakter"})
			return
		}
		if input.Priority != "Low" && input.Priority != "Medium" && input.Priority != "High" {
			c.JSON(http.StatusBadRequest, gin.H{"error": "Priority harus Low, Medium, atau High"})
			return
		}
		db.Model(&todo).Updates(input)
		c.JSON(http.StatusOK, todo)
	})

	// PUT /api/todos/:id/toggle
	r.PUT("/api/todos/:id/toggle", func(c *gin.Context) {
		var todo models.Todo
		if err := db.First(&todo, c.Param("id")).Error; err != nil {
			c.JSON(http.StatusNotFound, gin.H{"error": "Todo tidak ditemukan"})
			return
		}
		todo.Completed = !todo.Completed
		db.Save(&todo)
		c.JSON(http.StatusOK, todo)
	})

	// DELETE /api/todos/:id
	r.DELETE("/api/todos/:id", func(c *gin.Context) {
		var todo models.Todo
		if err := db.First(&todo, c.Param("id")).Error; err != nil {
			c.JSON(http.StatusNotFound, gin.H{"error": "Todo tidak ditemukan"})
			return
		}
		db.Delete(&todo)
		c.JSON(http.StatusOK, gin.H{"message": "Todo dihapus"})
	})

	r.Run(":8080")
}
