# AI/ML Specification for Recipe Recommendation System

## Overview

This document outlines the AI/ML components for the personalized diet and recipe recommendation system, including recommendation engines, image recognition, and recipe generation.

## 1. Recommendation Engine Architecture

### 1.1 Hybrid Recommendation System

The system uses a **hybrid approach** combining multiple techniques:

```
┌─────────────────────────────────────────────────────────────┐
│                    User Request                             │
│              (Daily Recommendations)                        │
└────────────────────┬────────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────────┐
│              Candidate Generation Layer                     │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐     │
│  │ Content-Based│  │ Collaborative│  │ Knowledge-   │     │
│  │ Filtering    │  │ Filtering    │  │ Based        │     │
│  └──────────────┘  └──────────────┘  └──────────────┘     │
└────────────────────┬────────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────────┐
│              Ranking & Filtering Layer                      │
│  • Allergies & Restrictions Filter                          │
│  • Time Constraints Filter                                  │
│  • Difficulty Filter                                        │
│  • Nutritional Goals Filter                                 │
│  • Diversity Scoring                                        │
└────────────────────┬────────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────────┐
│              Final Recommendations (Top 5)                  │
└─────────────────────────────────────────────────────────────┘
```

### 1.2 Content-Based Filtering

**Purpose**: Find recipes similar to what user has liked before, based on recipe features.

**Features**:
- Ingredients (TF-IDF vectors)
- Cuisine type (one-hot encoded)
- Meal type (one-hot encoded)
- Difficulty level (ordinal encoded)
- Nutritional profile (normalized)

**Implementation**:
```python
def content_based_recommendation(user_id, top_k=50):
    # Get user's liked recipes
    user_ratings = get_positive_ratings(user_id)  # rating >= 4

    # Create user preference vector
    user_profile_vector = np.mean([
        recipe.content_vector for recipe in user_ratings
    ], axis=0)

    # Calculate similarity with all recipes
    similarities = cosine_similarity(
        [user_profile_vector],
        all_recipe_vectors
    )[0]

    # Get top candidates
    top_indices = np.argsort(similarities)[-top_k:]
    return [recipes[i] for i in top_indices]
```

### 1.3 Collaborative Filtering

**Purpose**: Find recipes liked by users with similar preferences.

**Matrix Factorization Approach**:
```python
# User-Recipe Interaction Matrix
# Rows: Users, Columns: Recipes, Values: Ratings (0-5, or implicit 1 for view)

from sklearn.decomposition import TruncatedSVD

def collaborative_recommendation(user_id, n_components=50):
    # Build sparse matrix
    matrix = build_user_recipe_matrix()

    # Matrix factorization
    svd = TruncatedSVD(n_components=n_components)
    user_factors = svd.fit_transform(matrix)
    recipe_factors = svd.components_

    # Predict ratings
    user_factor = user_factors[user_id]
    predicted_ratings = user_factor @ recipe_factors

    # Get top predictions (excluding already rated)
    top_indices = np.argsort(predicted_ratings)[::-1]
    return [recipes[i] for i in top_indices if i not in rated_recipes]
```

### 1.4 Knowledge-Based Filtering

**Purpose**: Hard constraints based on user profile.

**Rules**:
```python
def knowledge_based_filter(recipes, user_profile):
    filtered = []
    for recipe in recipes:
        # Allergy check
        if any(ingredient in user_profile.allergies
               for ingredient in recipe.ingredients):
            continue

        # Time constraint
        if (recipe.prep_time + recipe.cook_time) > user_profile.max_cooking_time:
            continue

        # Dietary restriction
        if not meets_dietary_requirements(recipe, user_profile):
            continue

        # Cuisine preference (soft filter - boost score)
        if recipe.cuisine_type in user_profile.cuisine_preferences:
            recipe.score *= 1.2

        filtered.append(recipe)

    return filtered
```

### 1.5 Learning to Rank (LTR)

**Purpose**: Combine multiple signals into final ranking.

**Features for LTR**:
- Content similarity score
- Collaborative score
- User's past rating average for this cuisine
- Recipe popularity (global)
- Recency of recipe
- Nutritional alignment with goals
- Diversity score (avoid similar recipes)

**Model**: Gradient Boosted Decision Trees (XGBoost/LightGBM)

```python
def rank_recipes(user_id, candidate_recipes):
    features = []
    for recipe in candidate_recipes:
        feature_vector = [
            content_similarity(user_id, recipe),
            collaborative_score(user_id, recipe),
            user_cuisine_preference(user_id, recipe.cuisine_type),
            recipe.popularity_score,
            nutritional_alignment(user_id, recipe),
            diversity_score(user_id, recipe)
        ]
        features.append(feature_vector)

    # Predict relevance scores
    scores = ltr_model.predict(features)

    # Sort by score
    ranked_indices = np.argsort(scores)[::-1]
    return [candidate_recipes[i] for i in ranked_indices]
```

## 2. Daily Learning Loop

### 2.1 User Embedding Updates

**Purpose**: Continuously update user preference vector based on daily interactions.

**Process**:
```python
def update_user_embedding(user_id, daily_feedback):
    """
    daily_feedback: {
        'ratings': [(recipe_id, rating), ...],
        'weight': float,
        'adherence': int,
        'liked_ingredients': [...],
        'disliked_ingredients': [...]
    }
    """

    # Get current embedding
    current_embedding = get_user_embedding(user_id)

    # Update based on new ratings
    for recipe_id, rating in daily_feedback['ratings']:
        recipe_vector = get_recipe_embedding(recipe_id)

        # Weighted update (higher rating = stronger influence)
        learning_rate = rating / 5.0 * 0.1
        current_embedding = (
            (1 - learning_rate) * current_embedding +
            learning_rate * recipe_vector
        )

    # Update ingredient preferences
    for ingredient in daily_feedback['liked_ingredients']:
        update_ingredient_weight(user_id, ingredient, +0.1)

    for ingredient in daily_feedback['disliked_ingredients']:
        update_ingredient_weight(user_id, ingredient, -0.1)

    # Save updated embedding
    save_user_embedding(user_id, current_embedding)

    return current_embedding
```

### 2.2 Model Retraining Schedule

**Weekly Batch Retraining**:
- **Monday 2 AM**: Collect all interactions from past week
- **Feature Engineering**: Update user embeddings, recipe features
- **Model Training**: Retrain LTR model with new data
- **Validation**: A/B test new model vs current
- **Deployment**: If improved, deploy new model

**Real-time Updates**:
- User embeddings: Updated daily
- Ingredient weights: Updated immediately
- Recipe popularity: Updated hourly

## 3. Image Recognition for Fridge Scanning

### 3.1 Ingredient Detection Pipeline

```
┌─────────────────────────────────────────────────────────────┐
│                    User Uploads Photo                       │
└────────────────────┬────────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────────┐
│              Object Detection (Google Vision /              │
│              AWS Rekognition / YOLOv8)                      │
│  • Detect multiple objects in image                         │
│  • Bounding boxes + labels                                  │
│  • Confidence scores                                        │
└────────────────────┬────────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────────┐
│              Ingredient Classification                      │
│  • Map detected objects to ingredients                      │
│  • Standardize names (e.g., "tomato" → "Tomato")           │
│  • Remove false positives                                   │
└────────────────────┬────────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────────┐
│              Quantity Estimation (Optional)                 │
│  • Size estimation from bounding box                        │
│  • Comparison with known objects                            │
│  • User manual input fallback                               │
└────────────────────┬────────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────────┐
│              Fridge Inventory Update                        │
└─────────────────────────────────────────────────────────────┘
```

### 3.2 Implementation Options

**Option A: Cloud API (Recommended for MVP)**
```python
def detect_ingredients_google_vision(image_path):
    from google.cloud import vision

    client = vision.ImageAnnotatorClient()

    with open(image_path, 'rb') as image_file:
        content = image_file.read()

    image = vision.Image(content=content)

    # Object detection
    objects = client.object_localization(image=image).localized_object_annotations

    ingredients = []
    for obj in objects:
        if obj.name in INGREDIENT_CATALOG:
            ingredients.append({
                'name': standardize_ingredient_name(obj.name),
                'confidence': obj.score,
                'bounding_box': obj.bounding_poly.normalized_vertices
            })

    return ingredients
```

**Option B: Self-hosted Model**
```python
def detect_ingredients_yolo(image_path):
    import torch
    from models.yolo import Model

    # Load fine-tuned YOLOv8 model
    model = torch.load('models/ingredient_detector.pt')

    results = model(image_path)

    ingredients = []
    for detection in results[0].boxes:
        class_id = int(detection.cls)
        confidence = float(detection.conf)

        if confidence > 0.7:
            ingredient_name = model.names[class_id]
            ingredients.append({
                'name': ingredient_name,
                'confidence': confidence
            })

    return ingredients
```

### 3.3 Ingredient Catalog

**Categories**:
- **Proteins**: chicken, beef, fish, tofu, eggs, beans
- **Vegetables**: tomato, onion, garlic, spinach, broccoli
- **Fruits**: apple, banana, orange, berries
- **Grains**: rice, pasta, bread, quinoa
- **Dairy**: milk, cheese, yogurt, butter
- **Pantry**: oil, spices, flour, sugar

**Training Data**: 10,000+ images per category from Open Images Dataset + custom photos

## 4. Recipe Generation from Ingredients

### 4.1 Recipe Generation Pipeline

```
┌─────────────────────────────────────────────────────────────┐
│              Available Ingredients List                     │
│  (from fridge scan or manual input)                         │
└────────────────────┬────────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────────┐
│              Ingredient Analysis                            │
│  • Categorize: protein, veg, carb, spice                    │
│  • Identify missing gaps for complete meal                  │
│  • Determine cuisine potential                              │
└────────────────────┬────────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────────┐
│              Recipe Template Matching                       │
│  • Find recipes that match ingredient profile                │
│  • Identify missing ingredients (1-2 items)                 │
│  • Generate substitution suggestions                        │
└────────────────────┬────────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────────┐
│              AI Recipe Generation (LLM)                     │
│  • Generate instructions based on ingredients                │
│  • Adjust quantities for serving size                        │
│  • Create descriptive name and description                  │
└────────────────────┬────────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────────┐
│              Nutritional Calculation                         │
│  • Estimate calories/macros from ingredients                 │
│  • Validate against user goals                              │
└─────────────────────────────────────────────────────────────┘
```

### 4.2 LLM Prompt Engineering

```python
def generate_recipe_from_ingredients(ingredients, user_profile, missing=[]):
    prompt = f"""
    You are a professional chef and nutritionist. Create a healthy recipe using these ingredients:

    Available: {', '.join(ingredients)}
    Missing (optional): {', '.join(missing) if missing else 'None'}

    User Profile:
    - Cuisine preferences: {user_profile.cuisine_preferences}
    - Cooking skill: {user_profile.cooking_skill_level}
    - Max cooking time: {user_profile.max_cooking_time} minutes
    - Dietary restrictions: {user_profile.dietary_restrictions}
    - Calorie target: {user_profile.calorie_target} per meal

    Requirements:
    1. Create a complete, balanced meal
    2. Provide clear step-by-step instructions
    3. Include prep time and cook time
    4. Calculate approximate nutrition (calories, protein, carbs, fat)
    5. Suggest substitutions for missing ingredients
    6. Make it delicious and flavorful

    Format as JSON:
    {{
        "name": "Recipe Name",
        "description": "Brief description",
        "ingredients": [{{"name": "...", "amount": "...", "unit": "..."}}],
        "instructions": ["step 1", "step 2", ...],
        "prep_time": X,
        "cook_time": Y,
        "difficulty": "simple|medium",
        "cuisine": "...",
        "nutrition": {{"calories": X, "protein": Y, "carbs": Z, "fat": W}},
        "substitutions": [...]
    }}
    """

    # Call OpenAI API or local LLM
    response = llm.generate(prompt, temperature=0.7)
    return parse_json_response(response)
```

### 4.3 Smart Substitutions

```python
def generate_substitutions(missing_ingredients, available_ingredients):
    """
    Example: Missing 'cream', have 'milk' + 'butter'
    Suggest: 'milk + butter' as substitute
    """
    substitution_rules = {
        'cream': ['milk + butter', 'yogurt', 'coconut milk'],
        'egg': ['flax egg', 'banana', 'applesauce'],
        'butter': ['oil', 'margarine', 'applesauce'],
        'sugar': ['honey', 'maple syrup', 'stevia'],
        'flour': ['almond flour', 'oat flour', 'coconut flour'],
        # ... more rules
    }

    suggestions = {}
    for ingredient in missing_ingredients:
        if ingredient in substitution_rules:
            # Check which substitutes can be made with available ingredients
            possible = []
            for sub in substitution_rules[ingredient]:
                sub_ingredients = sub.split(' + ')
                if all(s in available_ingredients for s in sub_ingredients):
                    possible.append(sub)

            if possible:
                suggestions[ingredient] = possible

    return suggestions
```

## 5. Nutritional Analysis Engine

### 5.1 Calorie & Macro Calculation

```python
def calculate_nutrition(ingredients):
    """
    ingredients: [{"name": "chicken breast", "amount": 200, "unit": "g"}]
    """
    total = {
        'calories': 0,
        'protein': 0,
        'carbs': 0,
        'fat': 0
    }

    for ing in ingredients:
        # Get nutrition data from database
        nutrition_per_100g = get_nutrition_data(ing['name'])

        # Convert amount to grams
        amount_g = convert_to_grams(ing['amount'], ing['unit'])

        # Calculate
        multiplier = amount_g / 100
        total['calories'] += nutrition_per_100g['calories'] * multiplier
        total['protein'] += nutrition_per_100g['protein'] * multiplier
        total['carbs'] += nutrition_per_100g['carbs'] * multiplier
        total['fat'] += nutrition_per_100g['fat'] * multiplier

    return total
```

### 5.2 Nutrition Database

**Sources**:
- USDA FoodData Central API
- Open Food Facts database
- Custom nutrition data for common ingredients

**Storage**: PostgreSQL table with 1000+ common ingredients

## 6. Shopping List Optimization

### 6.1 Smart Aggregation

```python
def generate_shopping_list(recipes, user_profile):
    """
    Combine ingredients from multiple recipes
    - Aggregate quantities
    - Deduplicate items
    - Categorize by store section
    - Estimate costs
    """
    aggregated = {}

    for recipe in recipes:
        for ing in recipe.ingredients:
            key = ing['name'].lower()

            if key in aggregated:
                # Aggregate quantities (convert to same unit)
                aggregated[key]['amount'] += convert_units(
                    ing['amount'], ing['unit'],
                    aggregated[key]['unit']
                )
            else:
                aggregated[key] = {
                    'name': ing['name'],
                    'amount': ing['amount'],
                    'unit': ing['unit'],
                    'category': categorize_ingredient(ing['name']),
                    'store_section': get_store_section(ing['name']),
                    'estimated_cost': estimate_cost(ing['name'], ing['amount'])
                }

    # Add user's existing fridge items (subtract)
    fridge_items = get_user_fridge(user_profile.id)
    for item in fridge_items:
        if item['name'] in aggregated:
            # Reduce quantity if user already has some
            aggregated[item['name']]['amount'] = max(
                0,
                aggregated[item['name']]['amount'] - item['quantity']
            )

    # Filter out zero quantities
    final_list = [item for item in aggregated.values() if item['amount'] > 0]

    # Sort by store section
    final_list.sort(key=lambda x: x['store_section'])

    return final_list
```

### 6.2 Budget Optimization

```python
def optimize_for_budget(shopping_list, budget):
    """
    Suggest cheaper alternatives if over budget
    """
    total_cost = sum(item['estimated_cost'] for item in shopping_list)

    if total_cost <= budget:
        return shopping_list

    # Find expensive items
    sorted_items = sorted(shopping_list, key=lambda x: x['estimated_cost'], reverse=True)

    optimized = shopping_list.copy()

    for item in sorted_items:
        if total_cost <= budget:
            break

        # Find cheaper alternatives
        alternatives = get_cheaper_alternatives(item['name'])

        if alternatives:
            cheapest = min(alternatives, key=lambda x: x['cost'])
            total_cost -= item['estimated_cost']
            total_cost += cheapest['cost']

            # Update item
            item['name'] = cheapest['name']
            item['estimated_cost'] = cheapest['cost']
            item['note'] = f"Substituted for budget: {cheapest['reason']}"

    return optimized
```

## 7. Model Training & Deployment

### 7.1 Training Pipeline

```python
# training_pipeline.py

def weekly_training():
    """
    Runs every Monday 2 AM
    """
    # 1. Data Collection
    training_data = collect_weekly_data()

    # 2. Feature Engineering
    features = engineer_features(training_data)

    # 3. Train Models
    ltr_model = train_ltr_model(features)
    embedding_model = train_embedding_model(training_data)

    # 4. Validation
    metrics = validate_models(ltr_model, embedding_model)

    if metrics['improvement'] > 0.05:  # 5% improvement threshold
        # 5. Deploy
        deploy_models(ltr_model, embedding_model)

        # 6. A/B Test
        start_ab_test()

    return metrics
```

### 7.2 Monitoring & A/B Testing

**Metrics to Track**:
- Click-through rate on recommendations
- Recipe rating average
- Daily check-in completion rate
- User retention (7-day, 30-day)
- Weight loss correlation with adherence

**A/B Test Setup**:
- Control: Current model
- Treatment: New model
- Split: 50/50 random user assignment
- Duration: 1 week minimum
- Success criteria: 10% improvement in engagement metrics

## 8. Infrastructure Requirements

### 8.1 Compute Resources

**Training**:
- GPU: NVIDIA T4 or better (for embedding models)
- RAM: 16GB minimum
- Storage: 50GB for datasets

**Inference**:
- CPU: 4 cores (for real-time recommendations)
- RAM: 8GB
- Response time: < 500ms

### 8.2 Storage

**Vector Database** (Pinecone/Weaviate):
- Recipe embeddings: 100K vectors × 1536 dims
- User embeddings: 10K vectors × 1536 dims
- Query speed: < 100ms

**Relational Database** (PostgreSQL):
- User data, interactions, metadata
- Estimated size: 10GB for 100K users

### 8.3 API Services

**OpenAI API** (for recipe generation):
- Model: GPT-4 or GPT-3.5-turbo
- Estimated cost: $0.01 per recipe generation
- Rate limit: 10K requests/day

**Google Vision API** (for image recognition):
- Cost: $1.50 per 1000 images
- Rate limit: 600 requests/minute

## 9. Future Enhancements

### 9.1 Advanced Personalization
- **Seasonal recommendations**: Based on local seasonality
- **Mood-based suggestions**: Link mood to food choices
- **Social learning**: Learn from similar users' preferences
- **Microbiome integration**: Future health data integration

### 9.2 Voice & Conversational AI
- Voice commands for recipe search
- Conversational feedback ("I didn't like the spicy taste")
- Smart shopping list via voice

### 9.3 Advanced Image Recognition
- Food recognition from prepared meal photos
- Portion size estimation
- Nutritional analysis from meal photos

### 9.4 Reinforcement Learning
- Multi-armed bandit for recipe exploration
- Optimize for long-term user health outcomes
- Personalized learning rate per user

## 10. Implementation Roadmap

### Phase 1: MVP (Weeks 1-4)
- [ ] Rule-based recommendation system
- [ ] Basic content filtering
- [ ] Manual recipe entry
- [ ] Simple nutrition calculation

### Phase 2: ML Integration (Weeks 5-8)
- [ ] Implement collaborative filtering
- [ ] Build user embedding system
- [ ] Add daily learning loop
- [ ] Basic LTR model

### Phase 3: Advanced Features (Weeks 9-12)
- [ ] Image recognition integration
- [ ] Recipe generation with LLM
- [ ] Smart shopping lists
- [ ] A/B testing framework

### Phase 4: Optimization (Weeks 13-16)
- [ ] Model retraining pipeline
- [ ] Performance optimization
- [ ] Advanced analytics
- [ ] Scale to 10K users

This AI/ML specification provides a comprehensive roadmap for building intelligent, personalized recipe recommendations that learn and improve over time.