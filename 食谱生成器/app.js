// 家常食谱网站 - 主应用程序
// 功能：根据用户拥有的食材推荐食谱

class RecipeApp {
    constructor() {
        // 合并所有食谱数据文件
        this.recipes = [...recipesData];
        if (typeof additionalRecipes !== 'undefined') {
            this.recipes = this.recipes.concat(additionalRecipes);
        }
        if (typeof moreRecipes !== 'undefined') {
            this.recipes = this.recipes.concat(moreRecipes);
        }
        if (typeof extendedRecipes !== 'undefined') {
            this.recipes = this.recipes.concat(extendedRecipes);
        }
        if (typeof soupRecipes !== 'undefined') {
            this.recipes = this.recipes.concat(soupRecipes);
        }
        if (typeof westernRecipes !== 'undefined') {
            this.recipes = this.recipes.concat(westernRecipes);
        }
        this.filteredRecipes = [...this.recipes];
        this.currentFilters = {
            ingredients: [],
            matchMode: 'loose', // 'loose' 或 'strict'
            time: '',
            difficulty: '',
            cuisine: '',
            type: ''
        };
        
        this.init();
    }

    // 初始化应用程序
    init() {
        this.bindEvents();
        this.renderRecipes(this.recipes);
        this.updateResultCount(this.recipes.length);
    }

    // 绑定事件
    bindEvents() {
        // 搜索按钮点击
        document.getElementById('searchBtn').addEventListener('click', () => {
            this.handleIngredientSearch();
        });

        // 搜索框回车
        document.getElementById('searchInput').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.handleIngredientSearch();
            }
        });

        // 搜索框实时搜索（防抖）
        let searchTimeout;
        document.getElementById('searchInput').addEventListener('input', (e) => {
            clearTimeout(searchTimeout);
            searchTimeout = setTimeout(() => {
                this.handleIngredientSearch();
            }, 300);
        });

        // 匹配模式切换
        document.querySelectorAll('input[name="matchMode"]').forEach(radio => {
            radio.addEventListener('change', (e) => {
                this.currentFilters.matchMode = e.target.value;
                // 如果有输入的食材，重新搜索
                if (this.currentFilters.ingredients.length > 0) {
                    this.handleIngredientSearch();
                }
            });
        });

        // 筛选器变化
        document.getElementById('timeFilter').addEventListener('change', () => this.handleFilter());
        document.getElementById('difficultyFilter').addEventListener('change', () => this.handleFilter());
        document.getElementById('cuisineFilter').addEventListener('change', () => this.handleFilter());
        document.getElementById('typeFilter').addEventListener('change', () => this.handleFilter());

        // 热门食材标签点击
        document.querySelectorAll('.tag').forEach(tag => {
            tag.addEventListener('click', (e) => {
                const ingredient = e.target.dataset.ingredient;
                const currentValue = document.getElementById('searchInput').value.trim();
                // 如果搜索框已有内容，追加食材；否则直接填入
                if (currentValue) {
                    document.getElementById('searchInput').value = currentValue + ' ' + ingredient;
                } else {
                    document.getElementById('searchInput').value = ingredient;
                }
                this.handleIngredientSearch();
            });
        });

        // 关闭弹窗
        document.getElementById('closeModal').addEventListener('click', () => {
            this.closeModal();
        });

        // 点击弹窗外部关闭
        document.getElementById('recipeModal').addEventListener('click', (e) => {
            if (e.target.id === 'recipeModal') {
                this.closeModal();
            }
        });

        // ESC键关闭弹窗
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                this.closeModal();
            }
        });
    }

    // 处理食材搜索（核心功能）
    handleIngredientSearch() {
        const inputValue = document.getElementById('searchInput').value.trim();
        
        // 解析输入的食材（用空格分隔）
        if (inputValue) {
            this.currentFilters.ingredients = inputValue.toLowerCase().split(/\s+/).filter(ing => ing.length > 0);
        } else {
            this.currentFilters.ingredients = [];
        }
        
        // 显示智能推荐
        if (this.currentFilters.ingredients.length > 0) {
            this.showRecommendations();
        } else {
            this.hideRecommendations();
        }
        
        this.applyFilters();
    }

    // 处理筛选
    handleFilter() {
        this.currentFilters.time = document.getElementById('timeFilter').value;
        this.currentFilters.difficulty = document.getElementById('difficultyFilter').value;
        this.currentFilters.cuisine = document.getElementById('cuisineFilter').value;
        this.currentFilters.type = document.getElementById('typeFilter').value;
        
        this.applyFilters();
    }

    // 应用所有筛选条件
    applyFilters() {
        let results = [...this.recipes];

        // 应用食材筛选（核心功能）
        if (this.currentFilters.ingredients.length > 0) {
            results = this.findRecipesByIngredients(results, this.currentFilters.ingredients);
        }

        // 应用时间筛选
        if (this.currentFilters.time) {
            const maxTime = parseInt(this.currentFilters.time);
            results = results.filter(recipe => recipe.time <= maxTime);
        }

        // 应用难度筛选
        if (this.currentFilters.difficulty) {
            results = results.filter(recipe => recipe.difficulty === this.currentFilters.difficulty);
        }

        // 应用菜系筛选
        if (this.currentFilters.cuisine) {
            results = results.filter(recipe => recipe.cuisine === this.currentFilters.cuisine);
        }

        // 应用类型筛选
        if (this.currentFilters.type) {
            results = results.filter(recipe => recipe.type === this.currentFilters.type);
        }

        this.filteredRecipes = results;
        this.renderRecipes(results);
        this.updateResultCount(results.length);
    }

    // 根据食材查找食谱（核心算法）
    findRecipesByIngredients(recipes, inputIngredients) {
        const matchMode = this.currentFilters.matchMode;
        
        return recipes.filter(recipe => {
            const recipeIngredients = recipe.ingredients.map(ing => ing.toLowerCase());
            
            if (matchMode === 'strict') {
                // 严格匹配：食谱必须包含所有输入的食材
                return inputIngredients.every(inputIng => {
                    return recipeIngredients.some(recipeIng => {
                        // 支持部分匹配，如输入"鸡"可以匹配"鸡肉"、"鸡腿"
                        return recipeIng.includes(inputIng) || inputIng.includes(recipeIng);
                    });
                });
            } else {
                // 宽松匹配：食谱包含任意一个输入的食材即可
                return inputIngredients.some(inputIng => {
                    return recipeIngredients.some(recipeIng => {
                        return recipeIng.includes(inputIng) || inputIng.includes(recipeIng);
                    });
                });
            }
        });
    }

    // 计算食谱与输入食材的匹配度（用于排序）
    calculateMatchScore(recipe, inputIngredients) {
        const recipeIngredients = recipe.ingredients.map(ing => ing.toLowerCase());
        let score = 0;
        let matchedCount = 0;
        
        inputIngredients.forEach(inputIng => {
            // 检查每个输入食材是否在食谱中
            const matchedIndex = recipeIngredients.findIndex(recipeIng => 
                recipeIng.includes(inputIng) || inputIng.includes(recipeIng)
            );
            
            if (matchedIndex !== -1) {
                matchedCount++;
                // 主料匹配给更高分（前3个食材通常为主料）
                if (matchedIndex < 3) {
                    score += 10;
                } else {
                    score += 5;
                }
            }
        });
        
        // 匹配率越高分数越高
        const matchRate = matchedCount / inputIngredients.length;
        score += matchRate * 20;
        
        // 额外加分：简单快速的食谱
        if (recipe.difficulty === '简单') score += 2;
        if (recipe.time <= 30) score += 2;
        
        return { score, matchedCount, matchRate };
    }

    // 显示智能推荐
    showRecommendations() {
        const recommendSection = document.getElementById('recommendSection');
        const recommendGrid = document.getElementById('recommendGrid');
        const recommendDesc = document.getElementById('recommendDesc');
        
        // 获取匹配的食谱
        let recommendations = [...this.recipes];
        recommendations = this.findRecipesByIngredients(recommendations, this.currentFilters.ingredients);
        
        // 计算匹配度并排序
        const scoredRecipes = recommendations.map(recipe => {
            const { score, matchedCount, matchRate } = this.calculateMatchScore(recipe, this.currentFilters.ingredients);
            return { recipe, score, matchedCount, matchRate };
        });
        
        // 按匹配度排序
        scoredRecipes.sort((a, b) => b.score - a.score);
        
        // 取前6个
        const topRecommendations = scoredRecipes.slice(0, 6);
        
        if (topRecommendations.length > 0) {
            recommendSection.style.display = 'block';
            
            // 更新推荐描述
            const modeText = this.currentFilters.matchMode === 'strict' ? '严格匹配' : '宽松匹配';
            const ingredientsText = this.currentFilters.ingredients.join('、');
            recommendDesc.textContent = `根据您拥有的「${ingredientsText}」(${modeText})，为您找到以下食谱：`;
            
            recommendGrid.innerHTML = topRecommendations.map(item => 
                this.createRecipeCardWithMatchInfo(item.recipe, item.matchedCount, item.matchRate)
            ).join('');
            
            // 绑定推荐卡片点击事件
            topRecommendations.forEach(item => {
                const card = recommendGrid.querySelector(`[data-id="${item.recipe.id}"]`);
                if (card) {
                    card.addEventListener('click', () => this.showRecipeDetail(item.recipe));
                }
            });
        } else {
            this.hideRecommendations();
        }
    }

    // 隐藏推荐
    hideRecommendations() {
        document.getElementById('recommendSection').style.display = 'none';
    }

    // 渲染食谱列表
    renderRecipes(recipes) {
        const grid = document.getElementById('recipeGrid');
        
        if (recipes.length === 0) {
            const modeText = this.currentFilters.matchMode === 'strict' ? '严格匹配' : '宽松匹配';
            const ingredientsText = this.currentFilters.ingredients.length > 0 
                ? `「${this.currentFilters.ingredients.join('、')}」` 
                : '';
            
            grid.innerHTML = `
                <div class="no-results" style="grid-column: 1 / -1;">
                    <div class="no-results-icon">🍳</div>
                    <h3>没有找到相关食谱</h3>
                    <p>您拥有的食材${ingredientsText} (${modeText}) 没有找到匹配的食谱</p>
                    <p style="margin-top: 10px; font-size: 0.9rem;">建议：尝试减少食材数量，或切换到"宽松匹配"模式</p>
                </div>
            `;
            return;
        }
        
        // 如果有输入食材，按匹配度排序
        if (this.currentFilters.ingredients.length > 0) {
            const scoredRecipes = recipes.map(recipe => {
                const { score } = this.calculateMatchScore(recipe, this.currentFilters.ingredients);
                return { recipe, score };
            });
            scoredRecipes.sort((a, b) => b.score - a.score);
            recipes = scoredRecipes.map(item => item.recipe);
        }
        
        grid.innerHTML = recipes.map(recipe => this.createRecipeCard(recipe)).join('');
        
        // 绑定卡片点击事件
        recipes.forEach(recipe => {
            const card = grid.querySelector(`[data-id="${recipe.id}"]`);
            if (card) {
                card.addEventListener('click', () => this.showRecipeDetail(recipe));
            }
        });
    }

    // 创建食谱卡片HTML
    createRecipeCard(recipe) {
        const difficultyClass = {
            '简单': 'difficulty-easy',
            '中等': 'difficulty-medium',
            '困难': 'difficulty-hard'
        }[recipe.difficulty];

        const ingredientsPreview = recipe.ingredients.slice(0, 4).join('、') + 
            (recipe.ingredients.length > 4 ? '...' : '');

        return `
            <div class="recipe-card" data-id="${recipe.id}">
                <div class="recipe-image">${recipe.emoji}</div>
                <div class="recipe-content">
                    <h3 class="recipe-title">${recipe.name}</h3>
                    <div class="recipe-meta">
                        <span class="recipe-tag ${difficultyClass}">${recipe.difficulty}</span>
                        <span class="recipe-tag">${recipe.time}分钟</span>
                        <span class="recipe-tag">${recipe.cuisine}</span>
                    </div>
                    <p class="recipe-ingredients">食材：${ingredientsPreview}</p>
                </div>
            </div>
        `;
    }

    // 创建带匹配信息的食谱卡片（用于推荐区）
    createRecipeCardWithMatchInfo(recipe, matchedCount, matchRate) {
        const difficultyClass = {
            '简单': 'difficulty-easy',
            '中等': 'difficulty-medium',
            '困难': 'difficulty-hard'
        }[recipe.difficulty];

        const ingredientsPreview = recipe.ingredients.slice(0, 4).join('、') + 
            (recipe.ingredients.length > 4 ? '...' : '');

        // 匹配度百分比
        const matchPercent = Math.round(matchRate * 100);
        let matchBadge = '';
        if (matchPercent >= 80) {
            matchBadge = '<span class="match-badge match-high">🎯 高度匹配</span>';
        } else if (matchPercent >= 50) {
            matchBadge = '<span class="match-badge match-medium">✨ 中度匹配</span>';
        } else {
            matchBadge = '<span class="match-badge match-low">📌 部分匹配</span>';
        }

        return `
            <div class="recipe-card" data-id="${recipe.id}">
                <div class="recipe-image">${recipe.emoji}</div>
                <div class="recipe-content">
                    <h3 class="recipe-title">${recipe.name}</h3>
                    ${matchBadge}
                    <div class="recipe-meta">
                        <span class="recipe-tag ${difficultyClass}">${recipe.difficulty}</span>
                        <span class="recipe-tag">${recipe.time}分钟</span>
                        <span class="recipe-tag">${recipe.cuisine}</span>
                    </div>
                    <p class="recipe-ingredients">食材：${ingredientsPreview}</p>
                </div>
            </div>
        `;
    }

    // 更新结果计数
    updateResultCount(count) {
        const ingredientsText = this.currentFilters.ingredients.length > 0 
            ? `（匹配食材：${this.currentFilters.ingredients.join('、')}）` 
            : '';
        document.getElementById('resultCount').textContent = `共 ${count} 道食谱${ingredientsText}`;
    }

    // 显示食谱详情
    showRecipeDetail(recipe) {
        const modal = document.getElementById('recipeModal');
        const detail = document.getElementById('recipeDetail');
        
        const difficultyClass = {
            '简单': 'difficulty-easy',
            '中等': 'difficulty-medium',
            '困难': 'difficulty-hard'
        }[recipe.difficulty];

        // 高亮匹配的食材
        let ingredientsHtml = '';
        if (this.currentFilters.ingredients.length > 0) {
            ingredientsHtml = recipe.ingredients.map(ing => {
                const isMatched = this.currentFilters.ingredients.some(inputIng => 
                    ing.toLowerCase().includes(inputIng) || inputIng.includes(ing.toLowerCase())
                );
                return isMatched 
                    ? `<li class="matched-ingredient">✓ ${ing}</li>` 
                    : `<li>${ing}</li>`;
            }).join('');
        } else {
            ingredientsHtml = recipe.ingredients.map(ing => `<li>${ing}</li>`).join('');
        }

        detail.innerHTML = `
            <div class="detail-header">
                <h2 class="detail-title">${recipe.emoji} ${recipe.name}</h2>
                <div class="detail-meta">
                    <span class="detail-meta-item">
                        <span class="recipe-tag ${difficultyClass}">${recipe.difficulty}</span>
                    </span>
                    <span class="detail-meta-item">⏱️ ${recipe.time}分钟</span>
                    <span class="detail-meta-item">🍽️ ${recipe.cuisine}</span>
                    <span class="detail-meta-item">📂 ${recipe.type}</span>
                </div>
            </div>
            <div class="detail-body">
                <div class="detail-section">
                    <h3>📝 食材清单</h3>
                    <ul class="ingredients-list">
                        ${ingredientsHtml}
                    </ul>
                </div>
                <div class="detail-section">
                    <h3>👨‍🍳 烹饪步骤</h3>
                    <ol class="steps-list">
                        ${recipe.steps.map(step => `<li>${step}</li>`).join('')}
                    </ol>
                </div>
                ${recipe.tips ? `
                <div class="tips-box">
                    <h4>💡 小贴士</h4>
                    <p>${recipe.tips}</p>
                </div>
                ` : ''}
            </div>
        `;
        
        modal.style.display = 'block';
        document.body.style.overflow = 'hidden';
    }

    // 关闭弹窗
    closeModal() {
        const modal = document.getElementById('recipeModal');
        modal.style.display = 'none';
        document.body.style.overflow = '';
    }
}

// 页面加载完成后初始化应用
document.addEventListener('DOMContentLoaded', () => {
    new RecipeApp();
});

// 添加一些实用的工具函数
const RecipeUtils = {
    // 格式化时间
    formatTime(minutes) {
        if (minutes < 60) {
            return `${minutes}分钟`;
        }
        const hours = Math.floor(minutes / 60);
        const mins = minutes % 60;
        return mins > 0 ? `${hours}小时${mins}分钟` : `${hours}小时`;
    },

    // 获取难度颜色
    getDifficultyColor(difficulty) {
        const colors = {
            '简单': '#27ae60',
            '中等': '#f39c12',
            '困难': '#e74c3c'
        };
        return colors[difficulty] || '#95a5a6';
    },

    // 随机获取食谱
    getRandomRecipes(count = 1) {
        const shuffled = [...recipesData].sort(() => 0.5 - Math.random());
        return shuffled.slice(0, count);
    },

    // 根据食材获取食谱
    getRecipesByIngredient(ingredient) {
        return recipesData.filter(recipe => 
            recipe.ingredients.some(ing => 
                ing.toLowerCase().includes(ingredient.toLowerCase())
            )
        );
    },

    // 获取今日推荐
    getDailyRecommendation() {
        const today = new Date().getDate();
        const index = today % recipesData.length;
        return recipesData[index];
    }
};

// 将工具函数暴露到全局
window.RecipeUtils = RecipeUtils;
