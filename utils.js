const qs = (selector, scope = document) => scope.querySelector(selector);
const qsa = (selector, scope = document) => Array.from(scope.querySelectorAll(selector));
const setClass = (elements, className, on) => {
    const items = elements instanceof Element ? [elements] : Array.from(elements);
    items.forEach(element => element.classList.toggle(className, on));
};
