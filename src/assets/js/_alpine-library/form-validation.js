import Iodine from '@caneara/iodine';

import { isValueNotEmpty } from '~/utils/objects/isKeyNotEmpty';

const FormValidation = function (config) {
  if (config === undefined) return {};

  return {
    //* Form
    formData: {},
    allFormElements: null,
    isFormInvalid: true,
    iodine: null,
    fieldFocused: false,
    postState: {
      isPosting: false,
      response: {
        success: false,
        message: '',
        title: '',
        data: {},
      },
    },
    postMessage: {
      message: {},
      data: {},
    },
    isProcessing: false,
    isFormSubmitted: false,
    baseApiUrl: window.baseApiUrl || window.location.origin,
    postStatus: null,
    endpoint: config.endpoint || '/api/form-submission',

    // netlify form
    isNetlifyForm: config.isNetlifyForm,
    //* URLS
    postApiUrl: config.postApiUrl !== undefined ? config.postApiUrl : '',

    //* State
    hasInit: config.hasInit,
    initDispatchName: config.initDispatchName !== undefined ? config.initDispatchName : '',
    contentType: config.contentType !== undefined ? config.contentType : 'application/json',

    errorMessages: {
      after: "The date must be after: '[PARAM]'.",
      afterOrEqual: "The date must be after or equal to: '[PARAM]'.",
      array: '[FIELD] must be an array.',
      before: "The date must be before: '[PARAM]'.",
      beforeOrEqual: "The date must be before or equal to: '[PARAM]'.",
      boolean: '[FIELD] must be true or false.',
      date: '[FIELD] must be a date.',
      different: "[FIELD] must be different to '[PARAM]'.",
      endsWith: "[FIELD] must end with '[PARAM]'.",
      email: '[FIELD] must be a valid email address.',
      falsy: "[FIELD] must be a falsy value (false, 'false', 0 or '0').",
      in: '[FIELD] must be one of the following options: [PARAM].',
      integer: '[FIELD] must be an integer.',
      json: '[FIELD] must be a parsable JSON object string.',
      max: '[FIELD] must be less than or equal to [PARAM].',
      min: '[FIELD] must be greater than or equal to [PARAM].',
      maxLength: "[FIELD] must not be greater than '[PARAM]' in character length.",
      minLength: "[FIELD] must not be less than '[PARAM]' character length.",
      notIn: '[FIELD] must not be one of the following options: [PARAM].',
      numeric: '[FIELD] must be numeric.',
      optional: '[FIELD] is optional.',
      regexMatch: '[FIELD] must satisfy the regular expression: [PARAM].',
      required: '[FIELD] is required.',
      same: "[FIELD] must be '[PARAM]'.",
      startsWith: "[FIELD] must start with '[PARAM]'.",
      string: '[FIELD] must be a string.',
      truthy: '[FIELD] must be checked.',
      url: '[FIELD] must be a valid url.',
      uuid: '[FIELD] must be a valid UUID.',
    },

    honeyPot: 'hpfield',

    setupForm() {
      const vm = this;
      const inputElements = vm.allFormElements;
      // console.log("inputElements", inputElements);

      vm.isFormInvalid = true;

      inputElements.forEach((element) => {
        const dataset = element.dataset;
        const validationName = dataset.validationName;

        let validationRules = ``;
        if (dataset.validationRules) {
          validationRules = dataset.validationRules.split(',');
        }
        const isBoolean = dataset.isBoolean;
        const initialValue = dataset.initialValue;
        // console.log("element", element);

        // console.log("element", element);
        // console.log("validationName", validationName);

        vm.formData[validationName] = {
          fieldName: dataset.validationFieldName,
          name: element.name,
          isBoolean: isBoolean === undefined ? false : true,
          // value: initialValue ? initialValue : null,
          error: '',
          // initialValue: initialValue,
          rules: [...validationRules],
          customErrorMessage: dataset.validationErrorMessage,
        };

        // console.log(`element.type`, element.type);

        // setting up initial values
        if (initialValue) {
          if (element.type === 'checkbox') {
            vm.formData[validationName].value = [initialValue];
            vm.formData[validationName].initialValue = [initialValue];
          } else {
            vm.formData[validationName].value = initialValue;
            vm.formData[validationName].initialValue = initialValue;
          }
        } else {
          if (element.type === 'checkbox') {
            vm.formData[validationName].value = [];
            vm.formData[validationName].initialValue = [];
          } else {
            vm.formData[validationName].value = '';
            vm.formData[validationName].initialValue = '';
          }
        }

        // console.log(`initialValue for ${validationName}`, vm.formData[validationName].initialValue);

        // console.log(`vm.formData[${validationName}]`, vm.formData[validationName].value);
        // console.log("vm.formData", vm.formData);
      });

      vm.$nextTick(() => {
        vm.setupValidation();
      });
    },

    setupValidation() {
      const vm = this;
      const iodine = new Iodine();

      vm.iodine = iodine;

      Object.keys(vm.formData).forEach((key) => {
        const item = vm.formData[key];

        if (isValueNotEmpty(item.initialValue)) {
          item.value = item.initialValue;
        } else {
          item.value = null;
        }

        vm.$watch(`formData.${key}.value`, () => {
          if (vm.postStatus !== null && vm.postStatus !== 200) {
            vm.postStatus = null;
          }

          vm.checkValid(item);
        });
      });

      // isReset = false;
    },

    isFormValid() {
      const vm = this;

      vm.isFormInvalid = Object.values(vm.formData).some((field) => field.error);
      return !this.isFormInvalid;
    },

    transformArrayToObject(inputString) {
      const [name, param] = inputString.split(':').map((item) => item.trim());

      if (param) {
        return { name, param };
      } else {
        return { name };
      }
    },

    getRuleMessage(rule, name) {
      const vm = this;
      const ruleObj = vm.transformArrayToObject(rule);

      let errorMessageItem = vm.errorMessages[ruleObj.name];
      let errorMessage = '';

      errorMessage = errorMessageItem
        .replace('[PARAM]', ruleObj.param !== undefined ? ruleObj.param : null)
        .replace('[FIELD]', name);

      return errorMessage;
    },

    setErrorMessage(item) {
      const vm = this;

      let messageObj = item.rules.reduce((acc, rule) => {
        acc[rule] = vm.getRuleMessage(rule, item.fieldName);
        return acc;
      }, {});

      return { ...messageObj };
    },

    checkValid(item) {
      const vm = this;

      let res = vm.iodine.assert(item.value, item.rules, vm.setErrorMessage(item));

      if (item.customErrorMessage && !res.valid) {
        res = { valid: false, rule: 'custom', error: item.customErrorMessage };
      }

      // console.log("item,res", res);
      // validation for checkbox -- Array
      if (Array.isArray(item.value) && item.value.length <= 0) {
        res = vm.iodine.assert('', item.rules, vm.setErrorMessage(item));
      }

      // check for any regex

      if (item.rules[0] === 'optional' && res.valid && item.value === null) {
        item.error = '';
      } else if (item.rules[0] === 'optional' && res.valid && isValueNotEmpty(item.value)) {
        item.error = null;
      } else if (item.rules[0] !== 'optional' && res.valid) {
        item.error = null;
      } else {
        item.error = res.error;
      }

      /*
      if (item.isBoolean) {
        const checkbox = document.querySelector(`input[name=${item.name}]`);

        if (checkbox.checked) {
          item.value = true;
        } else {
          item.value = null;
        }
      } else {
        if (item.rules[0] === "optional" && res.valid && item.value === null) {
          item.error = "";
        } else if (item.rules[0] === "optional" && res.valid && isValueNotEmpty(item.value)) {
          item.error = null;
        } else if (item.rules[0] !== "optional" && res.valid) {
          item.error = null;
        } else {
          item.error = res.error;
        }
      }*/

      vm.isFormValid();
    },

    validateForm() {
      const vm = this;

      Object.keys(vm.formData).forEach((key) => {
        const item = vm.formData[key];
        // console.log("item", item);

        vm.checkValid(item);
      });
    },

    handleSubmit() {
      const vm = this;

      vm.validateForm();

      vm.$nextTick(async () => {
        if (!vm.isFormInvalid && vm.formData[vm.honeyPot]?.value) {
          vm.isFormSubmitted = true;
        }

        if (!vm.isFormInvalid) {
          // const dataToSend = new URLSearchParams(new FormData(vm.$el)).toString();
          let dataToSend = {};

          Object.keys(vm.formData).forEach((key) => {
            const item = vm.formData[key];
            // pull email to
            dataToSend[item.name] = {
              value: item.value,
              rules: item.rules,
            };
          });

          // remove Honeypot
          if (dataToSend[vm.honeyPot]) {
            delete dataToSend[vm.honeyPot];
          }

          // console.log("dataToSend", dataToSend);

          let body = JSON.stringify(dataToSend);

          if (vm.isNetlifyForm) {
            vm.contentType = 'application/x-www-form-urlencoded';
            dataToSend = new URLSearchParams(new FormData(vm.$el)).toString();
            body = dataToSend;
          }

          vm.isProcessing = true;

          await fetch(vm.endpoint, {
            method: 'POST',
            headers: { 'Content-Type': vm.contentType },
            body: body,
          })
            .then((response) => console.log(response.status) || response) // output the status and return response
            .then((response) => response.text()) // send response body to next then chain
            .then((body) => {
              let parsedBody = JSON.parse(body);
              // console.log("parsedBody", parsedBody);
              vm.isFormSubmitted = true;
              vm.postState.response.success = parsedBody.success;
              vm.isProcessing = false;
              if (parsedBody.success) {
                this.$dispatch('download-prospectus');
              }
            })
            .catch((err) => {
              vm.postStatus = err.status ? err.status : null;
              vm.isFormSubmitted = false;
              vm.isProcessing = false;
            }); // you can use response body here

          // if (vm.isNetlifyForm) {
          //   console.log("resp", resp);
          // }
          // // console.log("resp", resp);

          // if (resp.status === 200) {
          //   vm.isFormSubmitted = true;
          //   vm.isProcessing = false;
          //   vm.postStatus = resp.status;

          //   vm.$root.removeEventListener("submit", vm.handleSubmit);

          //   vm.$nextTick(() => {
          //     vm.setupForm(true);
          //   });
          // } else {
          //   console.log("Error:::", resp);
          //   vm.postStatus = resp.status;
          //   vm.isFormSubmitted = false;
          //   vm.isProcessing = false;
          // }
        }
      });
    },

    resetForm() {
      const vm = this;

      Object.keys(vm.formData).forEach((key) => {
        const item = vm.formData[key];
        item.value = null;
        item.error = '';
      });
    },

    init() {
      const vm = this;
      const form = vm.$el;
      const formElements = Array.from(form.querySelectorAll('[x-input]'));
      // console.log("formElements", formElements);

      vm.allFormElements = formElements;

      vm.setupForm();

      // this event binding is used specially for netlify Forms
      vm.$el.addEventListener('submit', function (event) {
        event.preventDefault();
        vm.handleSubmit();
      });

      if (vm.hasInit) {
        vm.$nextTick(() => {
          vm.$dispatch(`${vm.initDispatchName}`);
        });
      }
    },
  };
};

export default FormValidation;
