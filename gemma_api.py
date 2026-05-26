import google.genai as genai

# Configure the API key
API_KEY = "AIzaSyA-uMW1NLXjvkfhl5A6czGUWdEZoV3qxWs"

# Create the client and generate content
client = genai.Client(api_key=API_KEY)

response = client.models.generate_content(
    model="gemma-4-26b-a4b-it",
    contents="Write a poem about a coder using an IDE called Antigravity.",
)

print(response.text)