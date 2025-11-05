{
  "info": {
    "name": "Skill Foundation API",
    "description": "Complete API collection for Skill Foundation platform",
    "schema": "https://schema.getpostman.com/json/collection/v2.1.0/collection.json"
  },
  "variable": [
    {
      "key": "base_url",
      "value": "http://localhost:3001",
      "type": "string"
    },
    {
      "key": "token",
      "value": "",
      "type": "string"
    }
  ],
  "item": [
    {
      "name": "🔐 Authentication",
      "item": [
        {
          "name": "Register User",
          "request": {
            "method": "POST",
            "header": [
              {
                "key": "Content-Type",
                "value": "application/json"
              }
            ],
            "body": {
              "mode": "raw",
              "raw": "{\n  \"username\": \"john_doe\",\n  \"email\": \"john@example.com\",\n  \"password\": \"password123\"\n}"
            },
            "url": {
              "raw": "{{base_url}}/auth/register",
              "host": ["{{base_url}}"],
              "path": ["auth", "register"]
            }
          }
        },
        {
          "name": "Login User",
          "request": {
            "method": "POST",
            "header": [
              {
                "key": "Content-Type",
                "value": "application/json"
              }
            ],
            "body": {
              "mode": "raw",
              "raw": "{\n  \"email\": \"john@example.com\",\n  \"password\": \"password123\"\n}"
            },
            "url": {
              "raw": "{{base_url}}/auth/login",
              "host": ["{{base_url}}"],
              "path": ["auth", "login"]
            }
          }
        },
        {
          "name": "Reset Password",
          "request": {
            "method": "POST",
            "header": [
              {
                "key": "Content-Type",
                "value": "application/json"
              }
            ],
            "body": {
              "mode": "raw",
              "raw": "{\n  \"email\": \"john@example.com\"\n}"
            },
            "url": {
              "raw": "{{base_url}}/auth/reset-password",
              "host": ["{{base_url}}"],
              "path": ["auth", "reset-password"]
            }
          }
        }
      ]
    },
    {
      "name": "👤 User Management",
      "item": [
        {
          "name": "Get All Users",
          "request": {
            "method": "GET",
            "url": {
              "raw": "{{base_url}}/user/get-all-users",
              "host": ["{{base_url}}"],
              "path": ["user", "get-all-users"]
            }
          }
        },
        {
          "name": "Get User by ID",
          "request": {
            "method": "GET",
            "url": {
              "raw": "{{base_url}}/user/get-user/ae7125cf-0a60-45e5-a75a-6335514dbfe9",
              "host": ["{{base_url}}"],
              "path": ["user", "get-user", "ae7125cf-0a60-45e5-a75a-6335514dbfe9"]
            }
          }
        },
        {
          "name": "Get Current User",
          "request": {
            "method": "GET",
            "header": [
              {
                "key": "Authorization",
                "value": "Bearer {{token}}"
              }
            ],
            "url": {
              "raw": "{{base_url}}/user/get-me",
              "host": ["{{base_url}}"],
              "path": ["user", "get-me"]
            }
          }
        },
        {
          "name": "Update Profile",
          "request": {
            "method": "PATCH",
            "header": [
              {
                "key": "Authorization",
                "value": "Bearer {{token}}"
              },
              {
                "key": "Content-Type",
                "value": "application/json"
              }
            ],
            "body": {
              "mode": "raw",
              "raw": "{\n  \"username\": \"new_username\",\n  \"bio\": \"I'm a passionate developer\",\n  \"skills\": [\"JavaScript\", \"React\", \"Node.js\"]\n}"
            },
            "url": {
              "raw": "{{base_url}}/user/update-me",
              "host": ["{{base_url}}"],
              "path": ["user", "update-me"]
            }
          }
        },
        {
          "name": "Delete Account",
          "request": {
            "method": "DELETE",
            "header": [
              {
                "key": "Authorization",
                "value": "Bearer {{token}}"
              }
            ],
            "url": {
              "raw": "{{base_url}}/user/delete-me",
              "host": ["{{base_url}}"],
              "path": ["user", "delete-me"]
            }
          }
        }
      ]
    },
    {
      "name": "🗺️ Roadmap Management",
      "item": [
        {
          "name": "Create Roadmap",
          "request": {
            "method": "POST",
            "header": [
              {
                "key": "Authorization",
                "value": "Bearer {{token}}"
              },
              {
                "key": "Content-Type",
                "value": "application/json"
              }
            ],
            "body": {
              "mode": "raw",
              "raw": "{\n  \"title\": \"Frontend Development\",\n  \"description\": \"Learn modern frontend technologies\"\n}"
            },
            "url": {
              "raw": "{{base_url}}/roadmap/create",
              "host": ["{{base_url}}"],
              "path": ["roadmap", "create"]
            }
          }
        },
        {
          "name": "Get All My Roadmaps",
          "request": {
            "method": "GET",
            "header": [
              {
                "key": "Authorization",
                "value": "Bearer {{token}}"
              }
            ],
            "url": {
              "raw": "{{base_url}}/roadmap/my",
              "host": ["{{base_url}}"],
              "path": ["roadmap", "my"]
            }
          }
        },
        {
          "name": "Get Roadmap by ID",
          "request": {
            "method": "GET",
            "header": [
              {
                "key": "Authorization",
                "value": "Bearer {{token}}"
              }
            ],
            "url": {
              "raw": "{{base_url}}/roadmap/1",
              "host": ["{{base_url}}"],
              "path": ["roadmap", "1"]
            }
          }
        },
        {
          "name": "Update Roadmap",
          "request": {
            "method": "PATCH",
            "header": [
              {
                "key": "Authorization",
                "value": "Bearer {{token}}"
              },
              {
                "key": "Content-Type",
                "value": "application/json"
              }
            ],
            "body": {
              "mode": "raw",
              "raw": "{\n  \"title\": \"Updated Frontend Development\",\n  \"description\": \"Updated description\"\n}"
            },
            "url": {
              "raw": "{{base_url}}/roadmap/1",
              "host": ["{{base_url}}"],
              "path": ["roadmap", "1"]
            }
          }
        },
        {
          "name": "Delete Roadmap",
          "request": {
            "method": "DELETE",
            "header": [
              {
                "key": "Authorization",
                "value": "Bearer {{token}}"
              }
            ],
            "url": {
              "raw": "{{base_url}}/roadmap/1",
              "host": ["{{base_url}}"],
              "path": ["roadmap", "1"]
            }
          }
        }
      ]
    },
    {
      "name": "📋 Roadmap Items",
      "item": [
        {
          "name": "Create Roadmap Item",
          "request": {
            "method": "POST",
            "header": [
              {
                "key": "Authorization",
                "value": "Bearer {{token}}"
              },
              {
                "key": "Content-Type",
                "value": "application/json"
              }
            ],
            "body": {
              "mode": "raw",
              "raw": "{\n  \"title\": \"HTML & CSS Basics\",\n  \"description\": \"Learn the fundamentals of web markup\",\n  \"order\": 1\n}"
            },
            "url": {
              "raw": "{{base_url}}/roadmap/1/items",
              "host": ["{{base_url}}"],
              "path": ["roadmap", "1", "items"]
            }
          }
        },
        {
          "name": "Get All Roadmap Items",
          "request": {
            "method": "GET",
            "header": [
              {
                "key": "Authorization",
                "value": "Bearer {{token}}"
              }
            ],
            "url": {
              "raw": "{{base_url}}/roadmap/1/items",
              "host": ["{{base_url}}"],
              "path": ["roadmap", "1", "items"]
            }
          }
        },
        {
          "name": "Get Roadmap Item by ID",
          "request": {
            "method": "GET",
            "header": [
              {
                "key": "Authorization",
                "value": "Bearer {{token}}"
              }
            ],
            "url": {
              "raw": "{{base_url}}/roadmap/items/1",
              "host": ["{{base_url}}"],
              "path": ["roadmap", "items", "1"]
            }
          }
        },
        {
          "name": "Update Roadmap Item",
          "request": {
            "method": "PATCH",
            "header": [
              {
                "key": "Authorization",
                "value": "Bearer {{token}}"
              },
              {
                "key": "Content-Type",
                "value": "application/json"
              }
            ],
            "body": {
              "mode": "raw",
              "raw": "{\n  \"title\": \"Updated HTML & CSS\",\n  \"order\": 2\n}"
            },
            "url": {
              "raw": "{{base_url}}/roadmap/items/1",
              "host": ["{{base_url}}"],
              "path": ["roadmap", "items", "1"]
            }
          }
        },
        {
          "name": "Delete Roadmap Item",
          "request": {
            "method": "DELETE",
            "header": [
              {
                "key": "Authorization",
                "value": "Bearer {{token}}"
              }
            ],
            "url": {
              "raw": "{{base_url}}/roadmap/items/1",
              "host": ["{{base_url}}"],
              "path": ["roadmap", "items", "1"]
            }
          }
        }
      ]
    },
    {
      "name": "🤖 AI Generation",
      "item": [
        {
          "name": "Generate Roadmap with AI",
          "request": {
            "method": "POST",
            "header": [
              {
                "key": "Authorization",
                "value": "Bearer {{token}}"
              },
              {
                "key": "Content-Type",
                "value": "application/json"
              }
            ],
            "body": {
              "mode": "raw",
              "raw": "{\n  \"topic\": \"React Development\"\n}"
            },
            "url": {
              "raw": "{{base_url}}/ai/generate-roadmap",
              "host": ["{{base_url}}"],
              "path": ["ai", "generate-roadmap"]
            }
          }
        },
        {
          "name": "Generate Python Roadmap",
          "request": {
            "method": "POST",
            "header": [
              {
                "key": "Authorization",
                "value": "Bearer {{token}}"
              },
              {
                "key": "Content-Type",
                "value": "application/json"
              }
            ],
            "body": {
              "mode": "raw",
              "raw": "{\n  \"topic\": \"Python Programming\"\n}"
            },
            "url": {
              "raw": "{{base_url}}/ai/generate-roadmap",
              "host": ["{{base_url}}"],
              "path": ["ai", "generate-roadmap"]
            }
          }
        },
        {
          "name": "Generate Machine Learning Roadmap",
          "request": {
            "method": "POST",
            "header": [
              {
                "key": "Authorization",
                "value": "Bearer {{token}}"
              },
              {
                "key": "Content-Type",
                "value": "application/json"
              }
            ],
            "body": {
              "mode": "raw",
              "raw": "{\n  \"topic\": \"Machine Learning\"\n}"
            },
            "url": {
              "raw": "{{base_url}}/ai/generate-roadmap",
              "host": ["{{base_url}}"],
              "path": ["ai", "generate-roadmap"]
            }
          }
        }
      ]
    }
  ]
}
