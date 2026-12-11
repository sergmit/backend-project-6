// @ts-check

export default {
  translation: {
    appName: 'Менеджер задач',
    flash: {
      session: {
        create: {
          success: 'Вы залогинены',
          error: 'Неправильный емейл или пароль',
        },
        delete: {
          success: 'Вы разлогинены',
        },
      },
      users: {
        create: {
          error: 'Не удалось зарегистрировать',
          success: 'Пользователь успешно зарегистрирован',
        },
        update: {
          success: 'Пользователь успешно изменён',
        },
        delete: {
          success: 'Пользователь успешно удалён',
          error: 'Не удалось удалить пользователя: он используется в задачах',
        },
        access: {
          error: 'Вы не можете редактировать или удалять другого пользователя',
        },
      },
      statuses: {
        create: {
          success: 'Статус успешно создан',
          error: 'Не удалось создать статус',
        },
        update: {
          success: 'Статус успешно изменён',
          error: 'Не удалось изменить статус',
        },
        delete: {
          success: 'Статус успешно удалён',
          error: 'Не удалось удалить статус: он используется в задачах',
        },
      },
      labels: {
        create: {
          success: 'Метка успешно создана',
          error: 'Не удалось создать метку',
        },
        update: {
          success: 'Метка успешно изменена',
          error: 'Не удалось изменить метку',
        },
        delete: {
          success: 'Метка успешно удалена',
          error: 'Не удалось удалить метку: она используется в задачах',
        },
      },
      tasks: {
        create: {
          success: 'Задача успешно создана',
          error: 'Не удалось создать задачу',
        },
        update: {
          success: 'Задача успешно изменена',
          error: 'Не удалось изменить задачу',
        },
        delete: {
          success: 'Задача успешно удалена',
          error: 'Задачу может удалить только её автор',
        },
      },
      authError: 'Доступ запрещён! Пожалуйста, авторизируйтесь.',
    },
    layouts: {
      application: {
        users: 'Пользователи',
        statuses: 'Статусы',
        labels: 'Метки',
        tasks: 'Задачи',
        signIn: 'Вход',
        signUp: 'Регистрация',
        signOut: 'Выход',
        profile: 'Профиль',
      },
    },
    views: {
      session: {
        new: {
          signIn: 'Вход',
          submit: 'Войти',
        },
      },
      users: {
        id: 'ID',
        email: 'Email',
        password: 'Пароль',
        firstName: 'Имя',
        lastName: 'Фамилия',
        createdAt: 'Дата создания',
        index: {
          title: 'Пользователи',
          actions: 'Действия',
          edit: 'Изменить',
          delete: 'Удалить',
          empty: 'Пользователей пока нет',
        },
        new: {
          submit: 'Сохранить',
          signUp: 'Регистрация',
        },
        edit: {
          title: 'Редактирование профиля',
          submit: 'Изменить',
        },
        show: {
          title: 'Профиль',
          edit: 'Редактировать',
        },
      },
      statuses: {
        id: 'ID',
        name: 'Наименование',
        createdAt: 'Дата создания',
        index: {
          title: 'Статусы',
          actions: 'Действия',
          create: 'Создать статус',
          edit: 'Изменить',
          delete: 'Удалить',
          empty: 'Статусов пока нет',
        },
        new: {
          title: 'Создание статуса',
          submit: 'Создать',
        },
        edit: {
          title: 'Изменение статуса',
          submit: 'Изменить',
        },
      },
      labels: {
        id: 'ID',
        name: 'Наименование',
        createdAt: 'Дата создания',
        index: {
          title: 'Метки',
          actions: 'Действия',
          create: 'Создать метку',
          edit: 'Изменить',
          delete: 'Удалить',
          empty: 'Меток пока нет',
        },
        new: {
          title: 'Создание метки',
          submit: 'Создать',
        },
        edit: {
          title: 'Изменение метки',
          submit: 'Изменить',
        },
      },
      tasks: {
        id: 'ID',
        name: 'Наименование',
        description: 'Описание',
        status: 'Статус',
        labels: 'Метки',
        labelsHint: 'Нажимайте на метки, чтобы выбрать несколько',
        selectStatus: 'Выберите статус',
        noExecutor: 'Без исполнителя',
        cancel: 'Отмена',
        noDescription: 'Описание отсутствует',
        by: 'от',
        creator: 'Создатель',
        executor: 'Исполнитель',
        createdAt: 'Дата создания',
        updatedAt: 'Дата обновления',
        index: {
          title: 'Задачи',
          actions: 'Действия',
          edit: 'Изменить',
          delete: 'Удалить',
          newTask: 'Создать задачу',
          empty: 'Задач пока нет',
          confirmDelete: 'Вы уверены?',
          notOwner: 'Только владелец может изменять/удалять',
          loginRequired: 'Пожалуйста, войдите чтобы создать задачу',
          myTasks: 'Только мои задачи',
          load: 'Показать',
          statusFilter: 'Статус',
          allStatuses: 'Все статусы',
          executorFilter: 'Исполнитель',
          allExecutors: 'Все исполнители',
          labelFilter: 'Метка',
          allLabels: 'Все метки',
        },
        new: {
          title: 'Создание задачи',
          submit: 'Создать',
        },
        edit: {
          title: 'Изменение задачи',
          submit: 'Изменить',
        },
        show: {
          title: 'Детали задачи',
          edit: 'Изменить',
          delete: 'Удалить',
        },
      },
      welcome: {
        index: {
          hello: 'Привет от Хекслета!',
          description: 'Практические курсы по программированию',
          more: 'Узнать Больше',
        },
      },
    },
    validation: {
      emailTaken: 'Этот email уже занят',
      statusNameTaken: 'Статус с таким наименованием уже существует',
      labelNameTaken: 'Метка с таким наименованием уже существует',
    },
  },
};
