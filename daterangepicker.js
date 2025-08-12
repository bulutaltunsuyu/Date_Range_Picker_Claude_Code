class DateRangePicker {
    constructor(element, options = {}) {
        this.element = typeof element === 'string' ? document.querySelector(element) : element;
        if (!this.element) {
            throw new Error('DateRangePicker: Element not found');
        }

        this.options = {
            language: 'tr',
            minDate: null,
            maxDate: null,
            startDate: null,
            endDate: null,
            onSelect: null,
            onChange: null,
            showPresets: true,
            autoApply: false,
            ...options
        };

        this.selectedStartDate = this.options.startDate;
        this.selectedEndDate = this.options.endDate;
        this.hoveredDate = null;
        this.currentMonth = new Date();
        this.isOpen = false;
        this.isMobile = window.innerWidth < 768;

        this.locale = {
            tr: {
                months: ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 
                        'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'],
                monthsShort: ['Oca', 'Şub', 'Mar', 'Nis', 'May', 'Haz', 
                             'Tem', 'Ağu', 'Eyl', 'Eki', 'Kas', 'Ara'],
                weekdays: ['Pazar', 'Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi'],
                weekdaysShort: ['Pz', 'Pt', 'Sa', 'Ça', 'Pe', 'Cu', 'Ct'],
                weekdaysMin: ['P', 'P', 'S', 'Ç', 'P', 'C', 'C'],
                today: 'Bugün',
                clear: 'Temizle',
                apply: 'Uygula',
                presets: {
                    thisWeek: 'Bu Hafta',
                    thisMonth: 'Bu Ay',
                    lastMonth: 'Geçen Ay',
                    thisYear: 'Bu Yıl',
                    flexible: 'Esnek tarihler'
                }
            },
            en: {
                months: ['January', 'February', 'March', 'April', 'May', 'June',
                        'July', 'August', 'September', 'October', 'November', 'December'],
                monthsShort: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
                             'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
                weekdays: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
                weekdaysShort: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
                weekdaysMin: ['S', 'M', 'T', 'W', 'T', 'F', 'S'],
                today: 'Today',
                clear: 'Clear',
                apply: 'Apply',
                presets: {
                    thisWeek: 'This Week',
                    thisMonth: 'This Month',
                    lastMonth: 'Last Month',
                    thisYear: 'This Year',
                    flexible: 'Flexible dates'
                }
            }
        };

        this.init();
    }

    init() {
        this.createPicker();
        this.bindEvents();
        this.updateInput();
        
        window.addEventListener('resize', () => {
            const wasMobile = this.isMobile;
            this.isMobile = window.innerWidth < 768;
            
            // If switching between mobile and desktop while open
            if (this.isOpen && wasMobile !== this.isMobile) {
                this.hide();
                setTimeout(() => this.show(), 100);
            } else if (this.isOpen) {
                this.position();
            }
        });
    }

    createPicker() {
        // No overlay needed anymore

        this.picker = document.createElement('div');
        this.picker.className = 'date-range-picker';
        
        const lang = this.locale[this.options.language] || this.locale.en;
        
        this.picker.innerHTML = `
            <div class="drp-header">
                <h2 class="drp-title">Tarih Seçin</h2>
                <button type="button" class="drp-close">
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <line x1="18" y1="6" x2="6" y2="18"></line>
                        <line x1="6" y1="6" x2="18" y2="18"></line>
                    </svg>
                </button>
            </div>
            ${this.options.showPresets ? this.createPresets() : ''}
            <div class="drp-calendars">
                <div class="drp-calendar drp-calendar-left"></div>
                <div class="drp-calendar drp-calendar-right"></div>
            </div>
            <div class="drp-footer">
                <button type="button" class="drp-clear-btn">${lang.clear}</button>
                <button type="button" class="drp-apply-btn">${lang.apply}</button>
            </div>
        `;
        
        document.body.appendChild(this.picker);
        
        this.calendarLeft = this.picker.querySelector('.drp-calendar-left');
        this.calendarRight = this.picker.querySelector('.drp-calendar-right');
        
        this.renderCalendars();
    }

    createPresets() {
        const lang = this.locale[this.options.language] || this.locale.en;
        return `
            <div class="drp-preset-buttons">
                <button type="button" class="drp-preset-btn" data-preset="flexible">${lang.presets.flexible}</button>
                <button type="button" class="drp-preset-btn" data-preset="thisWeek">${lang.presets.thisWeek}</button>
                <button type="button" class="drp-preset-btn" data-preset="thisMonth">${lang.presets.thisMonth}</button>
                <button type="button" class="drp-preset-btn" data-preset="lastMonth">${lang.presets.lastMonth}</button>
            </div>
        `;
    }

    renderCalendars() {
        const leftMonth = new Date(this.currentMonth.getFullYear(), this.currentMonth.getMonth(), 1);
        const rightMonth = new Date(this.currentMonth.getFullYear(), this.currentMonth.getMonth() + 1, 1);
        
        this.renderCalendar(this.calendarLeft, leftMonth, true);
        this.renderCalendar(this.calendarRight, rightMonth, false);
    }

    renderCalendar(container, month, isLeft) {
        const lang = this.locale[this.options.language] || this.locale.en;
        const year = month.getFullYear();
        const monthIndex = month.getMonth();
        
        const firstDay = new Date(year, monthIndex, 1);
        const lastDay = new Date(year, monthIndex + 1, 0);
        const startDate = new Date(firstDay);
        startDate.setDate(startDate.getDate() - firstDay.getDay());
        
        let html = `
            <div class="drp-month-header">
                <h3 class="drp-month-title">${lang.months[monthIndex]} ${year}</h3>
                <div class="drp-nav-buttons">
                    ${isLeft ? `
                        <button type="button" class="drp-nav-btn drp-prev-btn">
                            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                <polyline points="15 18 9 12 15 6"></polyline>
                            </svg>
                        </button>
                    ` : ''}
                    ${!isLeft ? `
                        <button type="button" class="drp-nav-btn drp-next-btn">
                            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                <polyline points="9 18 15 12 9 6"></polyline>
                            </svg>
                        </button>
                    ` : ''}
                </div>
            </div>
            <div class="drp-weekdays">
        `;
        
        for (let i = 0; i < 7; i++) {
            html += `<div class="drp-weekday">${lang.weekdaysMin[i]}</div>`;
        }
        
        html += '</div><div class="drp-days">';
        
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        
        for (let i = 0; i < 42; i++) {
            const currentDate = new Date(startDate);
            currentDate.setDate(startDate.getDate() + i);
            
            const isCurrentMonth = currentDate.getMonth() === monthIndex;
            const isToday = currentDate.getTime() === today.getTime();
            const isDisabled = this.isDateDisabled(currentDate);
            const isSelected = this.isDateSelected(currentDate);
            const isInRange = this.isDateInRange(currentDate);
            const isStartDate = this.isStartDate(currentDate);
            const isEndDate = this.isEndDate(currentDate);
            const isHoverRange = this.isDateInHoverRange(currentDate);
            
            let classes = ['drp-day'];
            if (!isCurrentMonth) classes.push('other-month');
            if (isToday) classes.push('today');
            if (isDisabled) classes.push('disabled');
            
            // Apply styles in correct order for visibility
            if (isHoverRange && !isDisabled) {
                classes.push('hover-range');
            }
            if (isInRange) {
                classes.push('in-range');
                if (isStartDate) classes.push('start-date');
                if (isEndDate) classes.push('end-date');
            }
            if (isSelected) {
                classes.push('selected');
                if (isStartDate) classes.push('selected-start');
                if (isEndDate) classes.push('selected-end');
            }
            
            html += `
                <button type="button" 
                        class="${classes.join(' ')}" 
                        data-date="${currentDate.toISOString()}"
                        ${isDisabled ? 'disabled' : ''}>
                    ${currentDate.getDate()}
                </button>
            `;
        }
        
        html += '</div>';
        container.innerHTML = html;
    }

    isDateDisabled(date) {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        
        if (this.options.minDate && date < this.options.minDate) return true;
        if (this.options.maxDate && date > this.options.maxDate) return true;
        
        // If start date is selected but not end date, disable dates before start date
        if (this.selectedStartDate && !this.selectedEndDate) {
            const dateTime = date.getTime();
            const startTime = this.selectedStartDate.getTime();
            if (dateTime < startTime) return true;
        }
        
        return false;
    }

    isDateSelected(date) {
        const dateTime = date.getTime();
        return (this.selectedStartDate && dateTime === this.selectedStartDate.getTime()) ||
               (this.selectedEndDate && dateTime === this.selectedEndDate.getTime());
    }

    isDateInRange(date) {
        if (!this.selectedStartDate) return false;
        
        const dateTime = date.getTime();
        const startTime = this.selectedStartDate.getTime();
        
        if (this.selectedEndDate) {
            const endTime = this.selectedEndDate.getTime();
            return dateTime >= startTime && dateTime <= endTime;
        }
        
        if (this.hoveredDate) {
            const hoverTime = this.hoveredDate.getTime();
            return dateTime >= Math.min(startTime, hoverTime) && 
                   dateTime <= Math.max(startTime, hoverTime);
        }
        
        return false;
    }

    isStartDate(date) {
        return this.selectedStartDate && date.getTime() === this.selectedStartDate.getTime();
    }

    isEndDate(date) {
        if (this.selectedEndDate) {
            return date.getTime() === this.selectedEndDate.getTime();
        }
        if (this.selectedStartDate && this.hoveredDate) {
            const maxTime = Math.max(this.selectedStartDate.getTime(), this.hoveredDate.getTime());
            return date.getTime() === maxTime;
        }
        return false;
    }
    
    isDateInHoverRange(date) {
        if (!this.selectedStartDate || this.selectedEndDate) return false;
        if (!this.hoveredDate) return false;
        
        const dateTime = date.getTime();
        const startTime = this.selectedStartDate.getTime();
        const hoverTime = this.hoveredDate.getTime();
        
        // Don't show hover range on the selected dates themselves
        if (dateTime === startTime || dateTime === hoverTime) return false;
        
        return dateTime > Math.min(startTime, hoverTime) && 
               dateTime < Math.max(startTime, hoverTime);
    }

    bindEvents() {
        this.element.addEventListener('click', (e) => {
            e.stopPropagation();
            this.show();
        });
        this.element.addEventListener('focus', (e) => {
            e.stopPropagation();
            this.show();
        });
        
        document.addEventListener('click', (e) => {
            if (!this.element.contains(e.target) && !this.picker.contains(e.target)) {
                this.hide();
            }
        });
        
        this.picker.addEventListener('click', (e) => {
            e.stopPropagation();
            
            if (e.target.classList.contains('drp-day') && !e.target.classList.contains('disabled')) {
                e.preventDefault();
                const clickedDate = new Date(e.target.dataset.date);
                clickedDate.setHours(0, 0, 0, 0);
                this.selectDate(clickedDate);
            }
            
            if (e.target.closest('.drp-prev-btn')) {
                e.preventDefault();
                this.previousMonth();
            }
            
            if (e.target.closest('.drp-next-btn')) {
                e.preventDefault();
                this.nextMonth();
            }
            
            if (e.target.closest('.drp-close')) {
                e.preventDefault();
                this.hide();
            }
            
            if (e.target.classList.contains('drp-clear-btn')) {
                e.preventDefault();
                this.clear();
            }
            
            if (e.target.classList.contains('drp-apply-btn')) {
                e.preventDefault();
                this.apply();
            }
            
            if (e.target.classList.contains('drp-preset-btn')) {
                e.preventDefault();
                this.selectPreset(e.target.dataset.preset);
            }
        });
        
        this.picker.addEventListener('mouseover', (e) => {
            if (e.target.classList.contains('drp-day') && !e.target.classList.contains('disabled')) {
                if (this.selectedStartDate && !this.selectedEndDate) {
                    const hoveredDate = new Date(e.target.dataset.date);
                    hoveredDate.setHours(0, 0, 0, 0);
                    
                    // Only show hover effect for dates after start date
                    if (hoveredDate.getTime() >= this.selectedStartDate.getTime()) {
                        if (this.hoveredDate?.getTime() !== hoveredDate.getTime()) {
                            this.hoveredDate = hoveredDate;
                            this.renderCalendars();
                        }
                    }
                }
            }
        });
        
        this.picker.addEventListener('mouseleave', () => {
            if (this.hoveredDate) {
                this.hoveredDate = null;
                this.renderCalendars();
            }
        });
        
        
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && this.isOpen) {
                this.hide();
            }
        });
    }

    selectDate(date) {
        date.setHours(0, 0, 0, 0);
        
        if (!this.selectedStartDate || (this.selectedStartDate && this.selectedEndDate)) {
            // First click - select start date
            this.selectedStartDate = new Date(date);
            this.selectedEndDate = null;
            this.hoveredDate = null;
            this.updateInput();
        } else {
            // Second click - select end date
            // Don't allow selecting dates before start date
            if (date.getTime() < this.selectedStartDate.getTime()) {
                return; // Simply ignore the click
            }
            
            // Normal case - set as end date
            this.selectedEndDate = new Date(date);
            this.hoveredDate = null;
            this.updateInput();
            
            if (!this.options.autoApply) {
                setTimeout(() => {
                    const applyBtn = this.picker.querySelector('.drp-apply-btn');
                    if (applyBtn) {
                        applyBtn.focus();
                    }
                }, 100);
            }
        }
        
        this.renderCalendars();
        
        if (this.options.autoApply && this.selectedStartDate && this.selectedEndDate) {
            setTimeout(() => {
                this.apply();
            }, 300);
        }
        
        if (this.options.onChange) {
            this.options.onChange(this.selectedStartDate, this.selectedEndDate);
        }
    }

    selectPreset(preset) {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        
        switch(preset) {
            case 'thisWeek':
                const startOfWeek = new Date(today);
                startOfWeek.setDate(today.getDate() - today.getDay() + 1);
                const endOfWeek = new Date(startOfWeek);
                endOfWeek.setDate(startOfWeek.getDate() + 6);
                this.selectedStartDate = startOfWeek;
                this.selectedEndDate = endOfWeek;
                break;
                
            case 'thisMonth':
                this.selectedStartDate = new Date(today.getFullYear(), today.getMonth(), 1);
                this.selectedEndDate = new Date(today.getFullYear(), today.getMonth() + 1, 0);
                break;
                
            case 'lastMonth':
                this.selectedStartDate = new Date(today.getFullYear(), today.getMonth() - 1, 1);
                this.selectedEndDate = new Date(today.getFullYear(), today.getMonth(), 0);
                break;
                
            case 'flexible':
                break;
        }
        
        this.renderCalendars();
        
        if (this.options.autoApply && this.selectedStartDate && this.selectedEndDate) {
            this.apply();
        }
    }

    previousMonth() {
        const newMonth = new Date(this.currentMonth);
        newMonth.setMonth(newMonth.getMonth() - 1);
        this.currentMonth = newMonth;
        this.renderCalendars();
    }

    nextMonth() {
        const newMonth = new Date(this.currentMonth);
        newMonth.setMonth(newMonth.getMonth() + 1);
        this.currentMonth = newMonth;
        this.renderCalendars();
    }

    show() {
        if (this.isOpen) return;
        
        this.isOpen = true;
        this.element.classList.add('active');
        this.picker.classList.add('active');
        
        this.position();
        this.renderCalendars();
    }

    hide() {
        if (!this.isOpen) return;
        
        this.isOpen = false;
        this.element.classList.remove('active');
        this.picker.classList.remove('active');
    }

    position() {
        if (this.isMobile) return;
        
        const rect = this.element.getBoundingClientRect();
        const pickerHeight = this.picker.offsetHeight;
        const pickerWidth = this.picker.offsetWidth;
        
        let top = rect.bottom + window.scrollY;
        let left = rect.left + window.scrollX;
        
        if (rect.bottom + pickerHeight > window.innerHeight) {
            top = rect.top + window.scrollY - pickerHeight;
            this.picker.classList.add('position-top');
        } else {
            this.picker.classList.remove('position-top');
        }
        
        if (rect.left + pickerWidth > window.innerWidth) {
            left = rect.right - pickerWidth + window.scrollX;
            this.picker.classList.add('position-left');
        } else {
            this.picker.classList.remove('position-left');
        }
        
        this.picker.style.top = `${top}px`;
        this.picker.style.left = `${left}px`;
    }

    clear() {
        this.selectedStartDate = null;
        this.selectedEndDate = null;
        this.hoveredDate = null;
        this.updateInput();
        this.renderCalendars();
        
        if (this.options.onSelect) {
            this.options.onSelect(null, null);
        }
    }

    apply() {
        this.updateInput();
        this.hide();
        
        if (this.options.onSelect) {
            this.options.onSelect(this.selectedStartDate, this.selectedEndDate);
        }
    }

    updateInput() {
        const lang = this.locale[this.options.language] || this.locale.en;
        
        if (this.selectedStartDate && this.selectedEndDate) {
            const startStr = `${this.selectedStartDate.getDate()} ${lang.monthsShort[this.selectedStartDate.getMonth()]}`;
            const endStr = `${this.selectedEndDate.getDate()} ${lang.monthsShort[this.selectedEndDate.getMonth()]}`;
            this.element.value = `${startStr} - ${endStr}`;
        } else if (this.selectedStartDate) {
            const startStr = `${this.selectedStartDate.getDate()} ${lang.monthsShort[this.selectedStartDate.getMonth()]}`;
            this.element.value = startStr;
        } else {
            this.element.value = '';
        }
    }

    setDates(startDate, endDate) {
        this.selectedStartDate = startDate;
        this.selectedEndDate = endDate;
        this.updateInput();
        this.renderCalendars();
    }

    getDates() {
        return {
            startDate: this.selectedStartDate,
            endDate: this.selectedEndDate
        };
    }

    destroy() {
        this.picker.remove();
        this.element.classList.remove('active');
    }
}