# Project Context

[Project Name] - Brief one-line description of what this project does.

**Tech Stack**: [e.g., TypeScript, Python, Java, Go, React, Node.js]  
**Architecture**: [e.g., Microservices, Monolith, Serverless]  
**Primary Language**: [Primary programming language used]

---

## 🎯 Critical Project Rules

<!-- Add project-specific critical constraints here -->
- NEVER commit secrets, API keys, or sensitive credentials to version control
- ALWAYS run tests before committing code
- Database migrations must be reversible
- [Add other critical rules specific to your project]

---

## 📁 Project Structure

```
/
├── src/                  # Source code
├── tests/                # Test files
├── docs/                 # Documentation
├── scripts/              # Build and utility scripts
└── [other key directories]
```

**Key Directories:**
- `src/`: [Description of what goes here]
- `tests/`: [Testing structure]
- [Other important directories]

---

## 🔧 Common Commands

### Development
```bash
# Start development server
npm run dev              # or: python manage.py runserver, go run main.go

# Build for production
npm run build            # or: mvn clean install, cargo build --release

# Run linter
npm run lint             # or: pylint ., golangci-lint run

# Format code
npm run format           # or: black ., gofmt -w .
```

### Testing
```bash
# Run all tests
npm test                 # or: pytest, go test ./...

# Run tests with coverage
npm run test:coverage    # or: pytest --cov, go test -cover ./...

# Run specific test file
npm test -- path/to/test # or: pytest path/to/test.py
```

### Database
```bash
# Run migrations
[migration command]      # e.g., npm run migrate, alembic upgrade head

# Create new migration
[create migration cmd]   # e.g., npm run migrate:create
```

---

## 📝 Code Style Guidelines

Follow Google's official style guides:

### TypeScript/JavaScript
- **Reference**: https://google.github.io/styleguide/tsguide.html
- Use 2 spaces for indentation (NOT tabs)
- Maximum line length: 80 characters
- Use `const` for immutable values, `let` for mutable (never `var`)
- Prefer template literals over string concatenation
- Use async/await over raw Promises
- File names: `kebab-case.ts` for files, `PascalCase` for classes
- Always use semicolons

**Example:**
```typescript
// Good
const userName = 'Alice';
const greeting = `Hello, ${userName}!`;

// Avoid
var userName = 'Alice';
const greeting = 'Hello, ' + userName + '!';
```

### Python
- **Reference**: https://google.github.io/styleguide/pyguide.html
- Use 4 spaces for indentation
- Maximum line length: 80 characters
- Use type hints for function signatures
- Follow PEP 8 naming conventions
- Use docstrings for all public modules, functions, classes, and methods
- Imports: standard library → third-party → local application

**Example:**
```python
def calculate_total(prices: list[float], tax_rate: float = 0.1) -> float:
    """Calculate total price including tax.
    
    Args:
        prices: List of item prices.
        tax_rate: Tax rate as decimal (default: 0.1 for 10%).
        
    Returns:
        Total price including tax.
    """
    subtotal = sum(prices)
    return subtotal * (1 + tax_rate)
```

### Java
- **Reference**: https://google.github.io/styleguide/javaguide.html
- Use 2 spaces for indentation
- Maximum line length: 100 characters
- Use Javadoc for all public APIs
- Class names: PascalCase
- Method/variable names: camelCase
- Constants: UPPER_SNAKE_CASE
- Always use braces for control structures

**Example:**
```java
public class UserService {
    private static final int MAX_RETRY_ATTEMPTS = 3;
    
    /**
     * Retrieves a user by their unique identifier.
     *
     * @param userId the unique identifier of the user
     * @return the User object, or null if not found
     */
    public User getUserById(String userId) {
        // Implementation
    }
}
```

### Go
- Run `gofmt` before committing
- Follow effective Go guidelines
- Use meaningful variable names (avoid single letters except for short-lived loops)
- Handle all errors explicitly
- Keep functions small and focused

### General Principles
- Write self-documenting code with clear variable and function names
- Avoid premature optimization
- Keep functions focused on a single responsibility
- Write tests for all new functionality
- Comment on "why", not "what" (code should explain what it does)

---

## 🧪 Testing Standards

### Test Structure
```
tests/
├── unit/           # Unit tests for individual functions/classes
├── integration/    # Integration tests for component interaction
└── e2e/           # End-to-end tests
```

### Testing Requirements
- All new features must include tests
- Maintain minimum test coverage: [e.g., 80%]
- Test file naming: `[module_name].test.[ext]` or `test_[module_name].[ext]`
- Use descriptive test names that explain what is being tested
- Follow AAA pattern: Arrange, Act, Assert

**Example Test Structure:**
```typescript
describe('UserService', () => {
  describe('getUserById', () => {
    it('should return user when valid ID is provided', () => {
      // Arrange
      const userId = '123';
      
      // Act
      const result = getUserById(userId);
      
      // Assert
      expect(result).toBeDefined();
      expect(result.id).toBe(userId);
    });
    
    it('should throw error when user is not found', () => {
      // Test implementation
    });
  });
});
```

---

## 🔄 Git Workflow

### Branch Naming
```
feature/short-description
bugfix/issue-number-description
hotfix/critical-issue-description
refactor/component-name
docs/documentation-topic
```

### Commit Messages
Follow conventional commits format:
```
<type>(<scope>): <subject>

<body>

<footer>
```

**Types:**
- `feat`: New feature
- `fix`: Bug fix
- `docs`: Documentation changes
- `style`: Code style changes (formatting, no logic change)
- `refactor`: Code refactoring
- `test`: Adding or updating tests
- `chore`: Maintenance tasks

**Example:**
```
feat(auth): add password reset functionality

Implement password reset flow with email verification.
Users can now request password reset via email link.

Closes #123
```

### Pull Request Process
1. Create feature branch from `main`/`develop`
2. Make changes and commit with descriptive messages
3. Push branch and create PR
4. Ensure CI/CD checks pass
5. Request review from at least [number] team members
6. Address review comments
7. Squash and merge after approval

---

## 🏗️ Architecture Patterns

### [Relevant Pattern Name - e.g., "Service Layer Pattern"]
```
Brief description of how this pattern is used in the project
```

### Error Handling
- Use try-catch for synchronous code
- Use try-catch with async/await for asynchronous code
- Create custom error classes for different error types
- Always log errors with sufficient context
- Never swallow errors silently

### API Design
- Use RESTful conventions
- API endpoints: `/api/v1/resource`
- HTTP methods: GET (read), POST (create), PUT/PATCH (update), DELETE (delete)
- Return appropriate status codes
- Include pagination for list endpoints
- Version your APIs

---

## 📦 Dependencies

### Adding New Dependencies
1. Check if functionality already exists in current dependencies
2. Evaluate package popularity, maintenance, and security
3. Add to appropriate dependency section (dependencies vs devDependencies)
4. Update documentation if the dependency affects workflows
5. Pin major versions to avoid breaking changes

### Dependency Updates
```bash
# Check for outdated packages
[package manager check command]

# Update dependencies
[package manager update command]
```

---

## 🔒 Security Guidelines

- Never commit API keys, passwords, or secrets
- Use environment variables for configuration
- Validate and sanitize all user inputs
- Use parameterized queries to prevent SQL injection
- Implement rate limiting for public endpoints
- Keep dependencies up-to-date to patch vulnerabilities
- Follow principle of least privilege

---

## 📚 Documentation

### Code Documentation
- Document all public APIs
- Use JSDoc (JavaScript/TypeScript), Javadoc (Java), or docstrings (Python)
- Include parameter types and return values
- Explain complex algorithms or business logic
- Keep documentation in sync with code

### README Updates
When adding major features:
1. Update README.md with new functionality
2. Add code examples if applicable
3. Update API documentation
4. Add migration guides for breaking changes

---

## 🐛 Debugging Tips

### Common Issues
[List common issues and their solutions specific to your project]

Example:
- **Issue**: Database connection timeout
  - **Solution**: Check environment variables, ensure database is running

### Useful Debug Commands
```bash
# View logs
[log viewing command]

# Debug mode
[debug mode command]

# Database inspection
[database inspection command]
```

---

## 🚀 Deployment

### Environments
- **Development**: Local development environment
- **Staging**: Pre-production testing environment
- **Production**: Live production environment

### Deployment Process
[Describe your deployment process]

Example:
1. Merge PR to main branch
2. CI/CD pipeline runs tests
3. Build artifacts created
4. Deploy to staging for verification
5. Deploy to production after approval

---

## 💡 Project-Specific Notes

### Important Considerations
[Add any project-specific warnings, gotchas, or important notes]

Examples:
- The authentication module has a 15-minute token expiration
- Background jobs run on a separate worker dyno
- Image uploads are limited to 5MB
- API rate limit: 100 requests per minute per IP

### External Services
[List external services and their purpose]

Example:
- **Stripe**: Payment processing
- **SendGrid**: Email delivery
- **AWS S3**: File storage
- **Redis**: Caching and session storage

---

## 📖 Additional Resources

- [Link to full project documentation]
- [Link to API documentation]
- [Link to architecture diagrams]
- [Link to team wiki or knowledge base]

---

## 🤝 Team Conventions

### Code Review Checklist
- [ ] Code follows style guidelines
- [ ] Tests are included and passing
- [ ] Documentation is updated
- [ ] No security vulnerabilities introduced
- [ ] Performance impact considered
- [ ] Error handling implemented
- [ ] Logging added where appropriate

### Communication
- Use GitHub issues for bug reports and feature requests
- Use PR comments for code-specific discussions
- Tag relevant team members for review
- Update ticket status in project management tool

---

**Last Updated**: [Date]  
**Maintained By**: [Team/Person Name]

---

## Notes for Claude Code

When making changes to this project:
1. Always read existing code in the relevant module before making changes
2. Follow the established patterns in the codebase
3. Run tests after making changes
4. Use the code style guidelines specified above
5. Ask for clarification if requirements are ambiguous
6. Suggest improvements where patterns could be better
7. Think step-by-step for complex implementations
