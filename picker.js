const calendarDictionary = {
	shortMonths: "Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec",
    shortDaysOfTheWeek: "Mon|Tue|Wed|Thu|Fri|Sat|Sun",
	cancel: "Cancel",
	confirm: "Confirm",
	today: "Today"
};

/* eslint-disable radix */
const pixelRatio = () => {
	const ctx = document.createElement("canvas").getContext("2d");
		const dpr = window.devicePixelRatio || 1;
		const bsr = ctx.webkitBackingStorePixelRatio ||
			ctx.mozBackingStorePixelRatio ||
			ctx.msBackingStorePixelRatio ||
			ctx.oBackingStorePixelRatio ||
			ctx.backingStorePixelRatio || 1;
	return dpr / bsr;
};
const getDates = (startDate, forwardDays, backwardDays, shortDaysOfTheWeek, shortMonths, today) => {
	const arrayDates = [];
	for (let i = -backwardDays; i <= forwardDays; i++) {
		const currentDate = new Date();
		currentDate.setDate(startDate.getDate() + i);
		if (i === 0) {
			arrayDates.push(today);
		} else {
			arrayDates.push(getDay(currentDate.getDay(), shortDaysOfTheWeek) + " " + currentDate.getDate() + " " + getMonth(currentDate.getMonth(), false, shortMonths));
		}
	}
	return arrayDates;
}
const createCanvasConfig = () => {
	const windowWidth = window.innerWidth;
	const PIXEL_RATIO = pixelRatio();
	const idArray = ["day", "hour", "minute", "period"];
	const content = document.getElementById("pickerModalContent");
	const header =  document.getElementById("pickerHeader");
	const body = document.getElementById("pickerBody");
	const width = content.offsetWidth - 20;
	const height = content.offsetHeight - (2 * header.offsetHeight);
	body.style.height = height;
	const configArray = [];
	idArray.forEach((value) => {
		const canvasConfig = {};
		canvasConfig.id = value;
		canvasConfig.height = height;
		if (value === "day") {
			canvasConfig.width = width / 2.5;
		} else {
			canvasConfig.width = width / 5;
		}
		if (windowWidth > 1024) {
			canvasConfig.fontSize = 21;
			canvasConfig.selectedFontSize = 24;
			canvasConfig.widthRatio = PIXEL_RATIO < 2 ? 2.75 : 2.65;
			canvasConfig.horizondalRatio = PIXEL_RATIO * 1.85;
			canvasConfig.scale = PIXEL_RATIO * 5.15;
			canvasConfig.animationSpeed = 25;
		} else if (windowWidth > 480) {
			canvasConfig.fontSize = 18;
			canvasConfig.selectedFontSize = 21;
			canvasConfig.widthRatio = 2.55;
			canvasConfig.horizondalRatio = PIXEL_RATIO * 1.75;
			canvasConfig.scale = PIXEL_RATIO * 4.75;
			canvasConfig.animationSpeed = 10;
		} else {
			canvasConfig.fontSize = 16;
			canvasConfig.selectedFontSize = 18;
			canvasConfig.widthRatio = 2.45;
			canvasConfig.horizondalRatio = PIXEL_RATIO * 1.85;
			canvasConfig.scale = PIXEL_RATIO * 4.75;
			canvasConfig.animationSpeed = 10;
		}
		configArray.push(canvasConfig);
	});
	return configArray;
}
const getMonth = (key, isIndex, shortMonths) => {
	const month = shortMonths.replace(/\s/g, '').split("|");
	return isIndex ? month.indexOf(key) : month[key];
}
const getDay = (dayIndex, shortDaysOfTheWeek) => {
	const weekdays = shortDaysOfTheWeek.replace(/\s/g, '').split("|");
	return weekdays[dayIndex];
}
/** Capitalize the word */
const capitalizeWord = (str) => {
	if (str.match(/[a-zA-Z]/)) {
		return str.toLowerCase().split(' ').map(function(word) {
			return word[0].toUpperCase() + word.substr(1);
		}).join(' ');
	} else {
		return str;
	}
}
// eslint-disable-next-line no-unused-vars
class DatePicker {
	constructor(_epg, spec) {
		this._epg = _epg;
		this.target = _epg.sideTarget;
		this.header = spec;
		this.epgForwardDays = parseInt( _epg.spec.epgForwardDays) || 7;
		this.epgReverseDays = parseInt( _epg.spec.epgReverseDays) || 7;
		this.shortDaysOfTheWeek =  _epg.spec.dictionary.shortDaysOfTheWeek || calendarDictionary.shortDaysOfTheWeek;
		this.shortMonths =  _epg.spec.dictionary.shortMonths || calendarDictionary.shortMonths;
		this.today = capitalizeWord(_epg.spec.dictionary.today) || calendarDictionary.today;
		this.confirm = _epg.spec.dictionary.confirm || calendarDictionary.confirm;
		this.cancel = _epg.spec.dictionary.cancel  || calendarDictionary.cancel;
		this.optionGroups = { day: [], hour: [], minute: [], period: [] };
		this.selectedOption = { day: 0, hour: 0, minute: 0, period: 0 };
		this.config = {};
		this.createButton = _epg.createButton;
		this.createDiv = _epg.createDiv;
		this.openCalendar = this.openCalendar.bind(this);
		this.setModalDisplay = this.setModalDisplay.bind(this);
		this.createModal();
	}

	createModal() {
		const me = this;
		const target = this.target;
		this.resetModalElements();
		const modal = this.createDiv("pickerModal", "pickerModal", target.id);
		const modalContent = this.createDiv("pickerModalContent", "pickerModalContent", modal.id);
		const modalHeader = this.createDiv("pickerHeader", "pickerHeader", modalContent.id);
		modalHeader.innerHTML = "<span class='pickerHdrText'>" + this.header+ "</span>";
		const pickerClose = this.createButton("pickerClose", "pickerClose", modalHeader.id);
		this.createDiv("pickerBody", "pickerBody", modalContent.id);
		const modalFooter = this.createDiv("pickerFooter", "pickerFooter", modalContent.id);
		this.createButton("pickerCancelBtn", "pickerCancelBtn", modalFooter.id, () => this.cancelCalendarSelection(), this.cancel);
		this.createButton("pickerSelectBtn", "pickerSelectBtn", modalFooter.id, () => this.confirmCalendarSelection(), this.confirm);
		modal.addEventListener('click', (e) => {   
			if (!modalContent.contains(e.target)){
				me.cancelCalendarSelection();
			}
		});
		pickerClose.addEventListener('click', () => {   
			me.cancelCalendarSelection();
		});
	}

	resetModalElements() {
		const modalSections = ["pickerModal", "pickerModalContent", "pickerFooter"];
		modalSections.forEach(id => {
			if (document.getElementById(id)){
				document.getElementById(id).remove();
			}
		})
	}

	createCanvas(callback) {
		let canvasEle = "";
		this.config = createCanvasConfig();
		const element = document.getElementById("pickerBody");
		this.config.forEach(param => {
			const val = `<canvas id=${param.id} width=${param.width} height=${param.height}></canvas>`
			canvasEle += val;
		});
		element.innerHTML = canvasEle;
		if (callback) {
			callback();
		}
	}

	generateOptionGroup(startDate, currentCalSelection) {
		this.optionGroups = {
			day: getDates(startDate, this.epgForwardDays, this.epgReverseDays, this.shortDaysOfTheWeek, this.shortMonths, this.today),
			hour: [...Array(13).keys()].map(num => num.toLocaleString()),
			minute: [...Array(60).keys()].map(num => num.toLocaleString('en-US', { minimumIntegerDigits: 2, useGrouping: false })),
			period: ["AM", "PM"]
		};
		if (!currentCalSelection) {
			this.selectedOption = {
				day: this.optionGroups.day.indexOf(this.today),
				hour: this.optionGroups.hour.indexOf(String((startDate.getHours() + 11) % 12 + 1)),
				minute: this.optionGroups.minute.indexOf(startDate.getMinutes().toLocaleString('en-US', { minimumIntegerDigits: 2, useGrouping: false })),
				period: this.optionGroups.period.indexOf(startDate.getHours() > 11 ? "PM" : "AM")
			}
		} else {
			this.selectedOption = currentCalSelection;
		}
	}

	createCalendar(currentCalSelection) {
		const me = this;
		me.generateOptionGroup(new Date(), currentCalSelection);
		me.config.forEach((params) => {
			// eslint-disable-next-line no-new
			new SelectPicker(document.getElementById(params.id), function (index) {
				if (index < 0 || index >= me.optionGroups[params.id].length) {
					return null;
				}
				return me.optionGroups[params.id][index];
			}, { index: me.selectedOption[params.id],  fontSize: params.fontSize, selectedFontSize: params.selectedFontSize, scale: params.scale, widthRatio: params.widthRatio, horizondalRatio: params.horizondalRatio, animationSpeed: params.animationSpeed },
				(index) => me.onChange(params.id, index)
			);
		})
	}

	onChange(key, value) {
		const startDate = new Date();
		const selectedDay = key === "day" ? value : this.selectedOption.day;
		if (selectedDay === 0 || selectedDay === 14) {
			const currentHourIndex = this.optionGroups.hour.indexOf(String((startDate.getHours() + 11) % 12 + 1));
			const currentMinuteIndex = this.optionGroups.minute.indexOf(startDate.getMinutes().toLocaleString('en-US', { minimumIntegerDigits: 2, useGrouping: false }));
			const currentPeriodIndex =this.optionGroups.period.indexOf(startDate.getHours() > 11 ? "PM" : "AM");
			if ((key === "hour" && currentHourIndex < value) || currentHourIndex < this.selectedOption.hour) {
				value = currentHourIndex;
			} 
			if ((key === "minute" && currentMinuteIndex < value) || currentMinuteIndex < this.selectedOption.minute) {
				value = currentMinuteIndex;
			}
			if ((key === "period" && currentPeriodIndex !== value) || currentPeriodIndex < this.selectedOption.period) {
				value = currentPeriodIndex;
			}
		}
		this.selectedOption = {
			...this.selectedOption,
			[key]: value
		}
	}

	setModalDisplay(isEnable) {
		const modal = document.getElementById("pickerModal");
		if (modal) {
			modal.style.display = isEnable ? "block" : "none";
		}
		const element = document.documentElement;
		if (element && isEnable) {
			element.classList.add("refreshLock");
			document.body.classList.add("refreshLock");
		} else if (element) {
			element.classList.remove("refreshLock");
			document.body.classList.remove("refreshLock");
			element.removeAttribute("class");
			document.body.removeAttribute("class");
		}
	}

	openCalendar(currentCalSelection) {
		const me = this;
		this.setModalDisplay(true);
		const callback = function() {
			me.createCalendar(currentCalSelection);
		}
		this.createCanvas(callback);
	}

	cancelCalendarSelection() {
		this.setModalDisplay(false);
	}

	confirmCalendarSelection() {
		const today = new Date();
		this.setModalDisplay(false);
		const day = this.optionGroups.day[this.selectedOption.day];
		let hour = Number(this.optionGroups.hour[this.selectedOption.hour]);
		const minute = this.optionGroups.minute[this.selectedOption.minute];
		const period = this.optionGroups.period[this.selectedOption.period];
		if (period === "PM" && hour < 12) hour = hour + 12;
		if (period === "AM" && hour === 12) hour = hour - 12;
		const dayArray = day.split(" ");
		const date = day === this.today ? today.getDate() : dayArray[1];
		const month = day === this.today ? today.getMonth() : getMonth(dayArray[2], true, this.shortMonths);
		const selectedDate = new Date(today.getFullYear(), month, date, hour, minute < 30 ? 0 : 30);
		this._epg.calendarConfirmAction(selectedDate, this.selectedOption);
	}
}

class SelectPicker {
	constructor(canvas, valueHandler, config, onchanged = null) {
		const rect = canvas.getBoundingClientRect();
		this.canvas = this.createHiDPICanvas(canvas, rect.width, rect.height);
		this.ctx = canvas.getContext('2d');
		this.blockInput = false;
		this.gotoIndex = (config != null && "index" in config) ? config.index : 0;
		this.currentIndex = this.gotoIndex;
		this.animationSpeed = (config != null && "animationSpeed" in config) ? config.animationSpeed : 10;
		this.animationSteps = (config != null && "animationSteps" in config) ? config.animationSteps : 5;
		this.currentAnimationStep = this.animationSteps;
		this.fontColor = (config != null && "font_color" in config) ? config.font_color : ["#FFFFFF", "#808080", "#505050"];
		this.selectedFontSize = (config != null && "selectedFontSize" in config) ? config.selectedFontSize : 24;
		this.font = (config != null && "font" in config) ? config.font : ["NunitoSans-SemiBold", "NunitoSans-Light"];
		this.fontSize = (config != null && "fontSize" in config) ? config.fontSize : 21;
		this.scale = (config != null && "scale" in config) ? config.scale : 7;
		this.widthRatio = (config != null && "widthRatio" in config) ? config.widthRatio : 3.25;
		this.horizondalRatio = (config != null && "horizondalRatio" in config) ? config.horizondalRatio : 3.25;
		this.addClickEvent = (config != null && "onclick" in config) ? config.onclick : true;
		this.addDblclickEvent = (config != null && "ondblclick" in config) ? config.ondblclick : true;
		this.addKeydownEvent = (config != null && "onkeydown" in config) ? config.onkeydown : true;
		this.addWheelEvent = (config != null && "onwheel" in config) ? config.onwheel : true;
		this.addTouchmoveEvent = (config != null && "ontouchmove" in config) ? config.ontouchmove : true;
		this.addResizeEvent = (config != null && "onresize" in config) ? config.onresize : true;
		this.valueHandler = valueHandler;
		this.onchanged = onchanged;
		const self = this;
		this.focused = false;
		this.mouseEventHandler = function (e) { self.mouseInteraction(e); };
		this.mouseFocusInEventHandler = function () { self.focused = true; };
		this.mouseFocusOutEventHandler = function () { self.focused = false; };
		this.keyEventHandler = function (e) { self.keyInteraction(e); };
		this.lastTouchY = null;
		this.touchStartHandler = function (e) { self.touchInteractionStart(e); };
		this.touchMoveHandler = function (e) { self.touchInteractionMove(e); };
		this.scrollEventHandler = function (e) { self.scrollInteraction(e); };
		this.resizeEventId = null;
		this.resizeEventHandler = function () { self.onresize(); };
		if (canvas.addEventListener) {
			if (this.addClickEvent) {
				canvas.addEventListener('click', this.mouseEventHandler, false);
			}
			if (this.addDblclickEvent) {
				canvas.addEventListener('dblclick', this.mouseEventHandler, false);
			}
			if (this.addKeydownEvent) {
				canvas.addEventListener('mouseover', this.mouseFocusInEventHandler, false);
				canvas.addEventListener('mouseout', this.mouseFocusOutEventHandler, false);
				document.addEventListener('keydown', this.keyEventHandler, false);
			}
			if (this.addWheelEvent) {
				canvas.addEventListener('wheel', this.scrollEventHandler, false);
				canvas.addEventListener('mousewheel', this.scrollEventHandler, false);
			}
			if (this.addTouchmoveEvent) {
				canvas.addEventListener('touchstart', this.touchStartHandler, false);
				canvas.addEventListener('touchmove', this.touchMoveHandler, false);
			}
			if (this.addResizeEvent) {
				window.addEventListener('resize', this.resizeEventHandler);
			}
		}
		this.updateView();
	}

	createHiDPICanvas(can, w, h, ratio) {
		if (!ratio) { ratio = pixelRatio(); }
		can.width = w * ratio;
		can.height = h * ratio;
		can.style.width = w + "px";
		can.style.height = h + "px";
		can.getContext("2d").setTransform(ratio, 0, 0, ratio, 0, 0);
		return can;
	}

	remove() {
		if (this.canvas.removeEventListener) {
			this.canvas.removeEventListener('click', this.mouseEventHandler);
			this.canvas.removeEventListener('dblclick', this.mouseEventHandler);
			this.canvas.removeEventListener('keydown', this.keyEventHandler);
			this.canvas.removeEventListener('wheel', this.scrollEventHandler);
			this.canvas.removeEventListener('touchstart', this.touchStartHandler);
			this.canvas.removeEventListener('touchmove', this.touchMoveHandler);
			this.canvas.removeEventListener('mousewheel', this.scrollEventHandler);
			window.removeEventListener('resize', this.resizeEventHandler);
		}
	}

	getValue() {
		return this.valueHandler(this.currentIndex);
	}

	setIndex(index) {
		this.blockInput = true;
		this.currentAnimationStep = 0;
		this.currentIndex = index;
		this.gotoIndex = index;
		this.updateView();
	}

	mouseInteraction(e) {
		const rect = this.canvas.getBoundingClientRect();
		// eslint-disable-next-line radix
		const goal = parseInt(e.clientY - rect.top);
		const selectedItem = this.elementArray.reduce(function(prev, curr) {
			return (Math.abs(curr.y - goal) < Math.abs(prev.y - goal) ? curr : prev);
		});
		const selectedIndex = this.elementArray.findIndex(obj =>  obj.value === selectedItem.value);
		const currentIndex = this.elementArray.findIndex(obj =>  obj.value === this.getValue());
		const gotoIndex = currentIndex - selectedIndex;
		if (!this.blockInput && gotoIndex !== 0) {
			this.blockInput = true;
			this.currentAnimationStep = 0;
			this.gotoIndex = this.gotoIndex - gotoIndex;
			this.updateView();
		}
	}

	keyInteraction(e) {
		if (this.focused) {
			const key = (window.event) ? window.event.keyCode : e.which;
			if (key === 83 || key === 40) {
				this.scrollInteraction({ deltaY: -1, ne: true });
			} else if (key === 87 || key === 38) {
				this.scrollInteraction({ deltaY: 1 });
			}
		}
	}

	touchInteractionStart(e) {
		this.lastTouchY = (e.touches ? e.changedTouches[0] : e).clientY;
	}

	touchInteractionMove(e) {
		const currentTouchY = (e.touches ? e.changedTouches[0] : e).clientY;
		if (this.lastTouchY != null && Math.abs(this.lastTouchY - currentTouchY) > 3) {
			if (this.lastTouchY > currentTouchY) {
				this.scrollInteraction({ deltaY: -1, ne: true });
			} else {
				this.scrollInteraction({ deltaY: 1 });
			}
		}
		this.lastTouchY = currentTouchY;
		e.preventDefault();
	}

	scrollInteraction(e) {
		if (!this.blockInput) {
			this.blockInput = true;
			this.currentAnimationStep = 0;
			if (e.deltaY > 0 && this.valueHandler(this.gotoIndex - 1) != null) {
				this.gotoIndex--;
				this.updateView();
			} else if (e.deltaY < 0 && this.valueHandler(this.gotoIndex + 1) != null) {
				this.gotoIndex++;
				this.updateView();
			} else {
				this.blockInput = false;
			}
		}
		if (!("ne" in e)) {
			e.preventDefault();
		}
	}
	
	onresize() {
		clearTimeout(this.resizeEventId);
		const self = this;
		this.resizeEventId = setTimeout(function () {
			self.updateView();
		}, 100);
	}

	drawText(text, point, color, fontStyle, rotate = 0, distance = null) {
		this.ctx.save();
		this.ctx.font = fontStyle;
		this.ctx.fillStyle = color;
		this.ctx.textAlign = 'center';
		this.ctx.textBaseline = 'middle';
		if (distance != null && distance !== 0) {
			distance = 1 - distance;
			this.ctx.globalAlpha = distance;
		}
		if (rotate !== 0) {
			this.ctx.translate(point[0], point[1]);
			this.ctx.rotate(rotate);
			this.ctx.fillText(text, 0, 0);
		} else {
			this.elementArray.push({value: text, x: parseInt(point[0]), y: parseInt(point[1])});
			this.ctx.fillText(text, parseInt(point[0]), parseInt(point[1]));
		}
		this.ctx.restore();
	}

	updateView() {
		const hBoxSize = this.canvas.height / this.scale;
		const horizontalCenter = this.canvas.width / this.horizondalRatio;
		let offset = hBoxSize * (this.currentAnimationStep / this.animationSteps) * ((this.currentIndex <= this.gotoIndex) ? -1 : 1);
		if (this.currentAnimationStep === this.animationSteps) {
			offset = 0;
			this.currentIndex = this.gotoIndex;
		}
		this.elementArray = [];
		this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
		for (let i = -2; i <= 2; i++) {
			const value = this.valueHandler(this.currentIndex + i);
			const y = ((i + this.widthRatio) * hBoxSize) + offset;
			if (i === 0) {
				this.drawText(String(value), [horizontalCenter, y], this.fontColor[Math.abs(i)], this.selectedFontSize + "px " + this.font[0], 0, Math.abs(y - (this.widthRatio * hBoxSize)) / (4 * hBoxSize));
			} else if (value != null) {
				this.drawText(String(value), [horizontalCenter, y], this.fontColor[Math.abs(i)], this.fontSize + "px " + this.font[1], 0, Math.abs(y - (this.widthRatio * hBoxSize)) / (4 * hBoxSize));
			}
		}
		if (this.currentAnimationStep !== this.animationSteps) {
			this.currentAnimationStep += 1;
			const self = this;
			setTimeout(function () { self.updateView(); }, this.animationSpeed);
		} else {
			this.blockInput = false;
			if (this.onchanged != null) {
				this.onchanged(this.currentIndex);
			}
		}
	}
}