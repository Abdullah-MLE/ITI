- css

- [CSS Specificity](https://www.w3schools.com/css/css_specificity.asp)

here:
```html
<p class="iti" id="nc"> hi</p>
```
```css
#nc = { ... }
.iti{ ... }
p{ ... }
```
the id has a higher Specificity than the class selector
the class has a higher Specificity than the type selector

- css position
    - we have 5 diractions: `top`, `bottom`, `left`, `right`, `z-index`

    - `static` the defult
        - the normal way
    - `relative` 
        - moves relative to it's original position
    - `absolute`
        - moves 
    - `fixed`
        - fixed for the viewport
    - `sticky`
        - scroll like normal but when it reach the top it become fixed

    `absolute` and `fixed` are the only ones that take `z-index`

    - flexbox
    - grid
    - tailwind